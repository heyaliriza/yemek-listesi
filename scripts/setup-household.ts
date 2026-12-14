/**
 * Haneyi kurar: kullanıcılar, hane, üyelikler, öğünler ve başlangıç kütüphanesi.
 * YALNIZCA LOKALDE çalıştırılır; secret (service role) anahtarı ister ve RLS'i atlar.
 *
 *   node --env-file=.env.local scripts/setup-household.ts scripts/users.dev.json
 *   node --env-file=.env.production.local scripts/setup-household.ts scripts/users.local.json
 *
 * Seçenekler:
 *   --reset-passwords   Var olan kullanıcıların şifresini dosyadakiyle değiştirir.
 *   --force-seed        Kütüphane daha önce eklenmiş olsa da eksik yemekleri ekler.
 *
 * Tekrar çalıştırmak güvenlidir: var olan kayıtlar değiştirilmez, yalnızca eksikler eklenir.
 */
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../src/types/database.ts'
import { REYON, SEED_DISHES } from './seed/dishes.ts'
import { SEED_RECIPES } from './seed/recipes.ts'

interface UserConfig {
  email: string
  password: string
  display_name: string
  role: 'planner' | 'member'
  color?: string
  emoji?: string
}

interface Config {
  household_name: string
  users: UserConfig[]
}

const DEFAULT_SLOTS = [
  { key: 'kahvalti', label: 'Kahvaltı', sort_order: 1, default_time: '08:30', is_active: false },
  { key: 'ogle', label: 'Öğle', sort_order: 2, default_time: '12:30', is_active: false },
  // Tek öğün: günde bir yemek planlanıyor
  { key: 'aksam', label: 'Öğün', sort_order: 3, default_time: '19:30', is_active: true },
  { key: 'ara', label: 'Ara öğün', sort_order: 4, default_time: '16:00', is_active: false },
]

function fail(message: string): never {
  console.error(`✗ ${message}`)
  process.exit(1)
}

const args = process.argv.slice(2)
const configPath = args.find((a) => !a.startsWith('--'))
const resetPasswords = args.includes('--reset-passwords')
const forceSeed = args.includes('--force-seed')

if (!configPath) fail('Kullanıcı dosyası verilmedi (örn. scripts/users.local.json).')
const url = process.env.SUPABASE_URL
const secretKey = process.env.SUPABASE_SECRET_KEY
if (!url || !secretKey) fail('SUPABASE_URL ve SUPABASE_SECRET_KEY tanımlı olmalı (--env-file ile).')

const config = JSON.parse(readFileSync(configPath, 'utf8')) as Config
if (!config.household_name || !config.users?.length) fail('Dosyada household_name ve users olmalı.')
if (!config.users.some((u) => u.role === 'planner')) fail('En az bir kullanıcı "planner" olmalı.')
for (const u of config.users) {
  if (!u.email || !u.display_name) fail('Her kullanıcının email ve display_name alanı olmalı.')
  if (!u.password || u.password.length < 10) fail(`${u.email}: şifre en az 10 karakter olmalı.`)
}

const admin = createClient<Database>(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

async function findUserId(email: string): Promise<string | null> {
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw error
    const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())
    if (found) return found.id
    if (data.users.length < 200) return null
  }
}

async function ensureUser(user: UserConfig): Promise<string> {
  const existing = await findUserId(user.email)
  if (existing) {
    if (resetPasswords) {
      const { error } = await admin.auth.admin.updateUserById(existing, { password: user.password })
      if (error) throw error
      console.log(`• ${user.email}: şifre güncellendi`)
    } else {
      console.log(`• ${user.email}: zaten var`)
    }
    return existing
  }
  const { data, error } = await admin.auth.admin.createUser({
    email: user.email,
    password: user.password,
    email_confirm: true, // e-posta doğrulaması yok; kayıtlar kapalı
  })
  if (error) throw error
  console.log(`✓ ${user.email}: oluşturuldu`)
  return data.user.id
}

async function createHousehold(): Promise<string> {
  const { data, error } = await admin.from('households').insert({ name: config.household_name }).select().single()
  if (error) throw error
  console.log(`✓ Hane oluşturuldu: ${config.household_name}`)
  return data.id
}

async function main() {
  console.log(`Supabase: ${url}`)

  const userIds = new Map<string, string>()
  for (const user of config.users) userIds.set(user.email, await ensureUser(user))

  // Hane: kullanıcılardan biri zaten bir haneye üyeyse onu kullan
  const { data: memberships, error: membershipError } = await admin
    .from('household_members')
    .select('household_id')
    .in('user_id', [...userIds.values()])
  if (membershipError) throw membershipError

  const householdId = memberships[0]?.household_id ?? (await createHousehold())

  const { error: membersError } = await admin.from('household_members').upsert(
    config.users.map((u) => ({
      household_id: householdId,
      user_id: userIds.get(u.email)!,
      display_name: u.display_name,
      role: u.role,
      color: u.color ?? '#B4441F',
      emoji: u.emoji ?? null,
    })),
    { onConflict: 'household_id,user_id', ignoreDuplicates: true },
  )
  if (membersError) throw membersError
  console.log('✓ Üyelikler hazır')

  const { error: slotsError } = await admin
    .from('meal_slots')
    .upsert(
      DEFAULT_SLOTS.map((s) => ({ ...s, household_id: householdId })),
      { onConflict: 'household_id,key', ignoreDuplicates: true },
    )
  if (slotsError) throw slotsError
  console.log('✓ Öğünler hazır')

  const { data: household, error: householdError } = await admin
    .from('households')
    .select('seeded_at')
    .eq('id', householdId)
    .single()
  if (householdError) throw householdError

  if (household.seeded_at && !forceSeed) {
    console.log('• Kütüphane daha önce eklenmiş (yeniden eklemek için --force-seed)')
  } else {
    await seedDishes(householdId)
  }

  await fillRecipes(householdId)
}

/** Tarifi boş olan başlangıç yemeklerine tarif yazar; elle düzenlenmiş tariflere dokunmaz. */
async function fillRecipes(householdId: string) {
  const { data, error } = await admin
    .from('dishes')
    .select('id, name')
    .eq('household_id', householdId)
    .is('recipe_notes', null)
  if (error) throw error
  const targets = data.filter((d) => SEED_RECIPES[d.name])
  for (const dish of targets) {
    const { error: updateError } = await admin
      .from('dishes')
      .update({ recipe_notes: SEED_RECIPES[dish.name] })
      .eq('id', dish.id)
      .is('recipe_notes', null)
    if (updateError) throw updateError
  }
  console.log(targets.length ? `✓ ${targets.length} yemeğe tarif eklendi` : '• Tarifler güncel')
}

async function seedDishes(householdId: string) {

  const { data: existing, error: existingError } = await admin
    .from('dishes')
    .select('name')
    .eq('household_id', householdId)
  if (existingError) throw existingError
  const existingNames = new Set(existing.map((d) => d.name))
  const missing = SEED_DISHES.filter((d) => !existingNames.has(d.name))

  if (missing.length) {
    const { data: inserted, error } = await admin
      .from('dishes')
      .insert(
        missing.map((d) => ({
          household_id: householdId,
          name: d.name,
          course: d.course,
          protein: d.protein,
          tags: d.tags,
          prep_minutes: d.prep,
          cook_minutes: d.cook,
          default_servings: 4,
          prep_ahead_text: d.prepAhead?.[0] ?? null,
          prep_ahead_hours: d.prepAhead?.[1] ?? null,
        })),
      )
      .select('id, name')
    if (error) throw error

    const idByName = new Map(inserted.map((d) => [d.name, d.id]))
    const ingredients = missing.flatMap((d) =>
      d.ingredients.map(([name, quantity, unit, reyon], index) => ({
        household_id: householdId,
        dish_id: idByName.get(d.name)!,
        name,
        quantity,
        unit,
        shop_category: REYON[reyon],
        is_estimate: true,
        sort_order: index,
      })),
    )
    const { error: ingredientsError } = await admin.from('dish_ingredients').insert(ingredients)
    if (ingredientsError) throw ingredientsError
    console.log(`✓ Kütüphaneye ${missing.length} yemek ve ${ingredients.length} malzeme eklendi`)
  } else {
    console.log('• Kütüphanede eksik yemek yok')
  }

  const { error: seededError } = await admin
    .from('households')
    .update({ seeded_at: new Date().toISOString() })
    .eq('id', householdId)
  if (seededError) throw seededError
}

main()
  .then(() => console.log('Bitti.'))
  .catch((error: unknown) => fail(error instanceof Error ? error.message : JSON.stringify(error)))
