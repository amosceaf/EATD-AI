-- EATD AI — Data API hardening and student-level Row Level Security.
-- Apply to the eatd_ai database on the main branch.
-- No anonymous grants are created.

ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ecue_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ecues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_ecues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS profile_self_select ON public.student_profiles;
CREATE POLICY profile_self_select ON public.student_profiles
  FOR SELECT TO authenticated USING (auth_user_id = auth.user_id());
DROP POLICY IF EXISTS profile_self_insert ON public.student_profiles;
CREATE POLICY profile_self_insert ON public.student_profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth_user_id = auth.user_id() AND email ILIKE '%uvci%'
    AND account_role='student' AND account_status='active');
DROP POLICY IF EXISTS profile_self_update ON public.student_profiles;
CREATE POLICY profile_self_update ON public.student_profiles
  FOR UPDATE TO authenticated USING (auth_user_id = auth.user_id())
  WITH CHECK (auth_user_id = auth.user_id() AND account_role='student');

DROP POLICY IF EXISTS documents_self ON public.student_documents;
CREATE POLICY documents_self ON public.student_documents FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS ecue_progress_self ON public.ecue_progress;
CREATE POLICY ecue_progress_self ON public.ecue_progress FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS settings_self ON public.user_settings;
CREATE POLICY settings_self ON public.user_settings FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS student_ecues_self ON public.student_ecues;
CREATE POLICY student_ecues_self ON public.student_ecues FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS lesson_progress_self ON public.lesson_progress;
CREATE POLICY lesson_progress_self ON public.lesson_progress FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS conversations_self ON public.ai_conversations;
CREATE POLICY conversations_self ON public.ai_conversations FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS messages_self ON public.ai_messages;
CREATE POLICY messages_self ON public.ai_messages FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.ai_conversations c
    JOIN public.student_profiles p ON p.id=c.student_id
    WHERE c.id=conversation_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.ai_conversations c
    JOIN public.student_profiles p ON p.id=c.student_id
    WHERE c.id=conversation_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS submissions_self ON public.assessment_submissions;
CREATE POLICY submissions_self ON public.assessment_submissions FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS activity_self ON public.activity_log;
CREATE POLICY activity_self ON public.activity_log FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.student_profiles p
    WHERE p.id=student_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS forum_posts_read ON public.forum_posts;
CREATE POLICY forum_posts_read ON public.forum_posts
  FOR SELECT TO authenticated USING (status='published');
DROP POLICY IF EXISTS forum_posts_insert ON public.forum_posts;
CREATE POLICY forum_posts_insert ON public.forum_posts
  FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1
    FROM public.student_profiles p WHERE p.id=author_id AND p.auth_user_id=auth.user_id()));
DROP POLICY IF EXISTS forum_posts_update_own ON public.forum_posts;
CREATE POLICY forum_posts_update_own ON public.forum_posts
  FOR UPDATE TO authenticated USING (EXISTS (SELECT 1
    FROM public.student_profiles p WHERE p.id=author_id AND p.auth_user_id=auth.user_id()))
  WITH CHECK (EXISTS (SELECT 1
    FROM public.student_profiles p WHERE p.id=author_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS forum_comments_read ON public.forum_comments;
CREATE POLICY forum_comments_read ON public.forum_comments
  FOR SELECT TO authenticated USING (status='published');
DROP POLICY IF EXISTS forum_comments_insert ON public.forum_comments;
CREATE POLICY forum_comments_insert ON public.forum_comments
  FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1
    FROM public.student_profiles p WHERE p.id=author_id AND p.auth_user_id=auth.user_id()));

DROP POLICY IF EXISTS ecues_read ON public.ecues;
CREATE POLICY ecues_read ON public.ecues FOR SELECT TO authenticated USING (is_active=true);
DROP POLICY IF EXISTS courses_read ON public.courses;
CREATE POLICY courses_read ON public.courses FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS sections_read ON public.course_sections;
CREATE POLICY sections_read ON public.course_sections FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS resources_read ON public.learning_resources;
CREATE POLICY resources_read ON public.learning_resources FOR SELECT TO authenticated USING (is_public=true);
DROP POLICY IF EXISTS forum_categories_read ON public.forum_categories;
CREATE POLICY forum_categories_read ON public.forum_categories FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS announcements_published_read ON public.announcements;
CREATE POLICY announcements_published_read ON public.announcements
  FOR SELECT TO authenticated USING (published_at IS NOT NULL AND audience IN ('all','students'));
DROP POLICY IF EXISTS assessments_published_read ON public.assessments;
CREATE POLICY assessments_published_read ON public.assessments
  FOR SELECT TO authenticated USING (is_published=true);
-- assessment_questions deliberately has RLS enabled and no student policy:
-- expected answers must not be exposed through the public Data API.

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON public.ecues, public.courses, public.course_sections,
  public.learning_resources, public.forum_categories, public.announcements,
  public.assessments TO authenticated;
GRANT SELECT ON public.student_profiles TO authenticated;
REVOKE INSERT, UPDATE ON public.student_profiles FROM authenticated;
GRANT INSERT (auth_user_id,email,first_name,last_name,program)
  ON public.student_profiles TO authenticated;
GRANT UPDATE (first_name,last_name,profile_photo_url,preferred_language,theme,updated_at)
  ON public.student_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_documents,
  public.ecue_progress, public.user_settings, public.student_ecues,
  public.lesson_progress, public.ai_conversations, public.ai_messages,
  public.assessment_submissions, public.activity_log TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.forum_posts TO authenticated;
GRANT SELECT, INSERT ON public.forum_comments TO authenticated;
