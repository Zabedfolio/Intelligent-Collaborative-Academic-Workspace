import CourseResources from '../components/resources/CourseResources';

export default function Home() {
  return (
    <CourseResources
      courseId={process.env.NEXT_PUBLIC_COURSE_ID}
      courseName={process.env.NEXT_PUBLIC_COURSE_NAME || 'Course resources'}
    />
  );
}
