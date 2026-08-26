// src/features/courses/api.ts
import api from "@/lib/axios";
import { CourseFlat } from "./types";
import { Course } from "@/types";

export interface CourseDto {
  name: string;
  price: number;
  monthlyDuration?: number;
  durationMont?: number;
  lessonDuration?: number;
  durationMinut?: number;
  lessonInWeek?: number;
  weekDays?: number[];
  published?: boolean;
  image?: string;
  [key: string]: any;
}

export type CreateCourseDto = CourseDto;
export type UpdateCourseDto = Partial<CourseDto>;

export const coursesApi = {
  /** Create course — plain JSON REST API */
  create: async (body: CreateCourseDto) => {
    const res = await api.post("/courses/create", body);
    return res.data as { message: string; course: CourseFlat };
  },

  /** Get all courses */
  getAll: async () => {
    const { data } = await api.get("/courses/get-all");
    return (data as { message: string; count: number; courses: CourseFlat[] }).courses;
  },

  /** Get one course */
  getOne: async (id: string): Promise<Course> => {
    const { data } = await api.get<{ message: string; course: Course }>(`/courses/get-one/${id}`);
    return data.course;
  },

  /** Update course — plain JSON REST API */
  update: async (id: string, body: UpdateCourseDto): Promise<{ message: string; course: CourseFlat }> => {
    const res = await api.patch(`/courses/update-one/${id}`, body);
    return res.data as { message: string; course: CourseFlat };
  },

  /** Delete one course */
  remove: async (id: string) => {
    const { data } = await api.delete(`/courses/delete-one/${id}`);
    return data as { message: string; courseId?: string };
  },
};

export default coursesApi;
