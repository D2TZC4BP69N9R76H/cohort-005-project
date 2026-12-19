import { describe, it, expect, beforeEach } from "vitest";
import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";
import * as schema from "~/db/schema";
import { CourseStatus } from "~/db/schema";
import { markdown } from "~/lib/text";
import { createCatalog } from "../index.server";

let db: TestDb;
let base: ReturnType<typeof seedBaseData>;

beforeEach(() => {
  db = createTestDb();
  base = seedBaseData(db);
});

// ─── Fixtures ───
// No service writes courses, modules or lessons yet, so rows go in directly.
// Kept in one place so a schema change touches only this block.

let slugCounter = 0;

function addCategory(name: string) {
  slugCounter += 1;
  return db
    .insert(schema.categories)
    .values({ name, slug: `category-${slugCounter}` })
    .returning()
    .get();
}

function addCourse(
  title: string,
  createdAt: string,
  {
    status = CourseStatus.Published,
    categoryId = base.category.id,
  }: { status?: CourseStatus; categoryId?: number } = {}
) {
  slugCounter += 1;
  return db
    .insert(schema.courses)
    .values({
      title,
      slug: `course-${slugCounter}`,
      description: `${title} description`,
      salesCopy: markdown(title),
      instructorId: base.instructor.id,
      categoryId,
      status,
      coverImageUrl: `/covers/${slugCounter}.svg`,
      createdAt,
    })
    .returning()
    .get();
}

function addLessons(courseId: number, perModule: number[]) {
  perModule.forEach((lessonCount, moduleIndex) => {
    const mod = db
      .insert(schema.modules)
      .values({
        courseId,
        title: `Module ${moduleIndex}`,
        position: moduleIndex,
      })
      .returning()
      .get();
    for (let position = 0; position < lessonCount; position += 1) {
      db.insert(schema.lessons)
        .values({ moduleId: mod.id, title: `Lesson ${position}`, position })
        .run();
    }
  });
}

function landingPage() {
  return createCatalog(db).landingPage();
}

function titles() {
  return landingPage().newestCourses.map((course) => course.title);
}

// ─── Tests ───

describe("catalog.landingPage", () => {
  it("lists the three most recently published courses, newest first", () => {
    addCourse("January", "2030-01-01T00:00:00.000Z");
    addCourse("March", "2030-03-01T00:00:00.000Z");
    addCourse("February", "2030-02-01T00:00:00.000Z");
    addCourse("April", "2030-04-01T00:00:00.000Z");

    expect(titles()).toEqual(["April", "March", "February"]);
  });

  it("breaks a tie on creation time by the later course", () => {
    const first = addCourse("First", "2030-01-01T00:00:00.000Z");
    const second = addCourse("Second", "2030-01-01T00:00:00.000Z");

    expect(titles().slice(0, 2)).toEqual([second.title, first.title]);
  });

  it("leaves out draft and archived courses", () => {
    addCourse("Draft", "2030-01-01T00:00:00.000Z", {
      status: CourseStatus.Draft,
    });
    addCourse("Archived", "2030-01-02T00:00:00.000Z", {
      status: CourseStatus.Archived,
    });

    expect(titles()).toEqual(["Test Course"]);
  });

  it("returns what a course card needs", () => {
    const course = addCourse("Card", "2030-01-01T00:00:00.000Z");

    expect(landingPage().newestCourses[0]).toEqual({
      id: course.id,
      title: "Card",
      slug: course.slug,
      description: "Card description",
      coverImageUrl: course.coverImageUrl,
      instructorName: "Test Instructor",
      categoryName: "Programming",
      lessonCount: 0,
    });
  });

  it("counts lessons across every module of each course", () => {
    const big = addCourse("Big", "2030-01-02T00:00:00.000Z");
    const small = addCourse("Small", "2030-01-01T00:00:00.000Z");
    addLessons(big.id, [2, 3]);
    addLessons(small.id, [1, 0]);

    const counts = Object.fromEntries(
      landingPage().newestCourses.map((c) => [c.title, c.lessonCount])
    );
    expect(counts).toEqual({ Big: 5, Small: 1, "Test Course": 0 });
  });

  it("counts published courses and the categories that have one", () => {
    const design = addCategory("Design");
    addCategory("Empty");
    const drafts = addCategory("Only drafts");
    addCourse("Design course", "2026-01-01T00:00:00.000Z", {
      categoryId: design.id,
    });
    addCourse("Second programming course", "2026-01-02T00:00:00.000Z");
    addCourse("Draft", "2026-01-03T00:00:00.000Z", {
      status: CourseStatus.Draft,
      categoryId: drafts.id,
    });

    const { courseCount, categoryCount } = landingPage();
    expect({ courseCount, categoryCount }).toEqual({
      courseCount: 3,
      categoryCount: 2,
    });
  });

  it("is empty when nothing is published", () => {
    db.update(schema.courses).set({ status: CourseStatus.Draft }).run();

    expect(landingPage()).toEqual({
      newestCourses: [],
      courseCount: 0,
      categoryCount: 0,
    });
  });
});
