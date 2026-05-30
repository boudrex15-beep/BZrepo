import { supabase } from '../lib/supabase';
import { newSurvey } from '../spec.js';
import { slugify, uniqueSlug } from '../lib/slugify.js';

export async function listSurveys() {
  const { data, error } = await supabase
    .from('surveys')
    .select('id, name, slug, status, theme_preset, created_at, updated_at, scenes')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function createSurvey(name = 'Untitled survey') {
  const { data: { user } } = await supabase.auth.getUser();

  // Build a fresh survey from the spec
  const template = newSurvey({ name });

  // Generate a unique slug
  const { data: existing } = await supabase
    .from('surveys')
    .select('slug')
    .not('slug', 'is', null);
  const existingSlugs = (existing || []).map(r => r.slug);
  const slug = uniqueSlug(name, existingSlugs);

  const { data, error } = await supabase
    .from('surveys')
    .insert({
      user_id: user.id,
      name,
      slug,
      status: 'draft',
      theme_preset: template.theme.preset,
      scenes: template.scenes,
      logic: template.logic,
      distribution: {
        shortLink: null,
        embedAllowed: false,
        passwordGated: false,
        respondentMode: 'anonymous',
      },
      theme_overrides: {},
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function duplicateSurvey(survey) {
  const { data: { user } } = await supabase.auth.getUser();

  const { data: existing } = await supabase
    .from('surveys')
    .select('slug')
    .not('slug', 'is', null);
  const existingSlugs = (existing || []).map(r => r.slug);
  const newName = `${survey.name} (copy)`;
  const slug = uniqueSlug(newName, existingSlugs);

  const { data, error } = await supabase
    .from('surveys')
    .insert({
      user_id: user.id,
      name: newName,
      slug,
      status: 'draft',
      theme_preset: survey.theme_preset,
      scenes: survey.scenes,
      logic: survey.logic || { rules: [] },
      distribution: survey.distribution || {},
      theme_overrides: survey.theme_overrides || {},
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteSurvey(id) {
  const { error } = await supabase.from('surveys').delete().eq('id', id);
  if (error) throw error;
}
