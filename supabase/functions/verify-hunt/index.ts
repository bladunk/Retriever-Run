import { huntHandler } from './handler.js'

Deno.serve(huntHandler({
  authorizeGauntlet: Deno.env.get('RR_ENABLE_GAUNTLET') === 'true',
  gauntletCheckpoints: Deno.env.get('RR_ENABLE_GAUNTLET_CHECKPOINTS') === 'true',
  authorizeMastery: Deno.env.get('RR_ENABLE_MASTERY') === 'true',
  origin: Deno.env.get('SUPABASE_URL') ?? '',
  publishable: Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  service: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
}))
