
-- Courses table
CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  thumbnail_url text,
  price numeric NOT NULL DEFAULT 0,
  is_free boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'published',
  category text NOT NULL DEFAULT 'General',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Course modules table
CREATE TABLE public.course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  position integer NOT NULL DEFAULT 0,
  video_url text,
  duration text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Course enrollments table
CREATE TABLE public.course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  is_completed boolean NOT NULL DEFAULT false,
  UNIQUE(course_id, user_id)
);

-- Module completions table
CREATE TABLE public.module_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid NOT NULL REFERENCES public.course_enrollments(id) ON DELETE CASCADE,
  module_id uuid NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(enrollment_id, module_id)
);

-- Storage bucket for course thumbnails
INSERT INTO storage.buckets (id, name, public) VALUES ('course-thumbnails', 'course-thumbnails', true);

-- RLS for courses
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published courses" ON public.courses
  FOR SELECT USING (status = 'published' OR auth.uid() = user_id);

CREATE POLICY "Users can create courses" ON public.courses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own courses" ON public.courses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own courses" ON public.courses
  FOR DELETE USING (auth.uid() = user_id);

-- RLS for course_modules
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view modules" ON public.course_modules
  FOR SELECT USING (true);

CREATE POLICY "Course owner can manage modules" ON public.course_modules
  FOR ALL USING (EXISTS (SELECT 1 FROM public.courses WHERE courses.id = course_modules.course_id AND courses.user_id = auth.uid()));

-- RLS for course_enrollments
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own enrollments" ON public.course_enrollments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can enroll" ON public.course_enrollments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own enrollments" ON public.course_enrollments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Course owner can view enrollments" ON public.course_enrollments
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.courses WHERE courses.id = course_enrollments.course_id AND courses.user_id = auth.uid()));

-- RLS for module_completions
ALTER TABLE public.module_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own completions" ON public.module_completions
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.course_enrollments WHERE course_enrollments.id = module_completions.enrollment_id AND course_enrollments.user_id = auth.uid()));

CREATE POLICY "Users can complete modules" ON public.module_completions
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.course_enrollments WHERE course_enrollments.id = module_completions.enrollment_id AND course_enrollments.user_id = auth.uid()));

CREATE POLICY "Users can uncomplete modules" ON public.module_completions
  FOR DELETE USING (EXISTS (SELECT 1 FROM public.course_enrollments WHERE course_enrollments.id = module_completions.enrollment_id AND course_enrollments.user_id = auth.uid()));

-- Storage RLS for course-thumbnails
CREATE POLICY "Anyone can view course thumbnails" ON storage.objects
  FOR SELECT USING (bucket_id = 'course-thumbnails');

CREATE POLICY "Authenticated can upload course thumbnails" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'course-thumbnails' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update own course thumbnails" ON storage.objects
  FOR UPDATE USING (bucket_id = 'course-thumbnails' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own course thumbnails" ON storage.objects
  FOR DELETE USING (bucket_id = 'course-thumbnails' AND auth.uid()::text = (storage.foldername(name))[1]);
