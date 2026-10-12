import { query, getPool, closePool } from '../src/db.ts';
import crypto from 'crypto';

const API_BASE = 'http://localhost:3000';

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

function hashOtpCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim()).digest('hex');
}

async function runTests() {
  console.log('====================================================');
  console.log('🚀 STARTING FITBYMACRO STAGE 3 RELIABILITY & SECURITY SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}${detail ? ` - ${detail}` : ''}`);
      failed++;
    }
  }

  const testUserId = `usr_test_stage3_${Date.now()}`;
  const testPhone = `+999000111222`;
  const testToken = `tok_test_stage3_${crypto.randomBytes(16).toString('hex')}`;
  const testTokenHash = hashSessionToken(testToken);

  try {
    // ----------------------------------------------------
    // TEST SECTION 1: Health & Secret Leakage Check
    // ----------------------------------------------------
    console.log('--- TEST SECTION 1: Health Endpoint & Secret Protection ---');
    const healthRes = await fetch(`${API_BASE}/api/health`);
    const healthJson = await healthRes.json();
    assert(healthRes.status === 200, 'Health endpoint returns 200 OK');
    assert(healthJson.status === 'ok' && healthJson.db === 'connected', 'Health endpoint reports DB connected');
    assert(
      !JSON.stringify(healthJson).includes('postgres') &&
      !JSON.stringify(healthJson).includes('neon') &&
      !JSON.stringify(healthJson).includes('password'),
      'Health endpoint does not expose DATABASE_URL, passwords, or connection details'
    );

    // ----------------------------------------------------
    // TEST SECTION 2: Persistence After Restart / Database Integrity
    // ----------------------------------------------------
    console.log('\n--- TEST SECTION 2: Persistence & Neon Schema Verification ---');
    const now = new Date();
    const trialEnds = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    // Insert test user in users table
    await query(
      `INSERT INTO users (id, name, phone_number, status, is_verified, trial_ends_at, created_at, updated_at)
       VALUES ($1, $2, $3, 'trial', true, $4, NOW(), NOW())`,
      [testUserId, 'Stage3 Test User', testPhone, trialEnds]
    );

    // Insert session token in sessions table
    const sessId = `sess_test_${Date.now()}`;
    await query(
      `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, last_active_at)
       VALUES ($1, $2, $3, NOW() + interval '30 days', NOW(), NOW())`,
      [sessId, testUserId, testTokenHash]
    );

    // Insert nutrition profile in nutrition_profiles table
    const profId = `np_test_${Date.now()}`;
    await query(
      `INSERT INTO nutrition_profiles (id, user_id, activity_level, goal, target_calories, target_protein_g, target_carbs_g, target_fat_g, goal_pace, created_at, updated_at)
       VALUES ($1, $2, 'moderate', 'lose_weight', 2200, 175, 220, 70, '1.0 lb / week', NOW(), NOW())`,
      [profId, testUserId]
    );

    // Fetch dashboard via API using session token
    const dashRes = await fetch(`${API_BASE}/api/dashboard?token=${testToken}`);
    const dashJson = await dashRes.json();
    assert(dashRes.status === 200 && dashJson.success === true, 'Dashboard loaded from Neon via session token');
    assert(dashJson.data?.user?.id === testUserId, 'Dashboard user id matches database test user');
    assert(dashJson.data?.nutritionTargets?.calories === 2200, 'Dashboard targets match nutrition_profiles table (2200 kcal)');
    assert(dashJson.data?.nutritionTargets?.protein === 175, 'Dashboard target protein matches nutrition_profiles table (175g)');

    // ----------------------------------------------------
    // TEST SECTION 3: Meal Logging, Food Items & Idempotency Key
    // ----------------------------------------------------
    console.log('\n--- TEST SECTION 3: Meal Logging, Food Items & Idempotency Key ---');
    const testIdempotencyKey = `idem_${Date.now()}_abc`;

    const mealPayload = {
      name: 'Salmon Fillet with Sweet Potato',
      mealType: 'dinner',
      calories: 650,
      protein: 48,
      carbs: 45,
      fat: 22,
      loggedVia: 'whatsapp_photo',
      description: 'Grilled salmon 200g, baked sweet potato 150g',
      idempotency_key: testIdempotencyKey,
      food_items: [
        { name: 'Grilled Atlantic Salmon', portionDescription: '200g fillet', amountGrams: 200, calories: 420, protein: 44, carbs: 0, fat: 20 },
        { name: 'Baked Sweet Potato', portionDescription: '1 medium potato', amountGrams: 150, calories: 230, protein: 4, carbs: 45, fat: 2 },
      ],
    };

    const addMealRes1 = await fetch(`${API_BASE}/api/dashboard/meal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testToken}`,
      },
      body: JSON.stringify(mealPayload),
    });
    const addMealJson1 = await addMealRes1.json();
    assert(addMealRes1.status === 200 && addMealJson1.success === true, 'Meal added successfully via API');
    const createdMealId = addMealJson1.meal?.id;
    assert(Boolean(createdMealId), 'API returned created meal id');

    // Verify row in Neon meals table
    const mealDbRes = await query('SELECT * FROM meals WHERE id = $1', [createdMealId]);
    assert(mealDbRes.rows.length === 1, 'Meal persisted directly in Neon meals table');
    assert(mealDbRes.rows[0].user_id === testUserId, 'Meal in Neon linked to verified test user');
    assert(mealDbRes.rows[0].calories === 650, 'Meal calories accurately stored in Neon (650)');
    assert(mealDbRes.rows[0].idempotency_key === testIdempotencyKey, 'Idempotency key stored in Neon meals table');

    // Verify rows in Neon food_items table
    const fiDbRes = await query('SELECT * FROM food_items WHERE meal_id = $1 ORDER BY created_at ASC', [createdMealId]);
    assert(fiDbRes.rows.length === 2, 'Two food items persisted directly in Neon food_items table');
    assert(fiDbRes.rows[0].name === 'Grilled Atlantic Salmon' && Number(fiDbRes.rows[0].amount_grams) === 200, 'Food item 1 details persisted accurately in food_items table');
    assert(fiDbRes.rows[1].name === 'Baked Sweet Potato' && Number(fiDbRes.rows[1].amount_grams) === 150, 'Food item 2 details persisted accurately in food_items table');

    // TEST IDEMPOTENCY: Send identical meal with same idempotency_key
    const addMealRes2 = await fetch(`${API_BASE}/api/dashboard/meal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testToken}`,
      },
      body: JSON.stringify(mealPayload),
    });
    const addMealJson2 = await addMealRes2.json();
    assert(addMealRes2.status === 200 && addMealJson2.success === true, 'Idempotent request returned success');
    assert(addMealJson2.meal?.id === createdMealId, 'Idempotent request returned existing meal id (no duplicate created)');

    // Verify count in Neon meals table with this idempotency key
    const idemCountRes = await query('SELECT COUNT(*) FROM meals WHERE user_id = $1 AND idempotency_key = $2', [testUserId, testIdempotencyKey]);
    assert(Number(idemCountRes.rows[0].count) === 1, 'Neon meals table contains exactly 1 row for idempotency key (duplicate prevented)');

    // ----------------------------------------------------
    // TEST SECTION 4: Meal Deletion
    // ----------------------------------------------------
    console.log('\n--- TEST SECTION 4: Meal Deletion from Neon ---');
    const deleteMealRes = await fetch(`${API_BASE}/api/dashboard/meal/${createdMealId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${testToken}` },
    });
    const deleteJson = await deleteMealRes.json();
    assert(deleteMealRes.status === 200 && deleteJson.success === true, 'DELETE /api/dashboard/meal/:id returned success');

    // Verify meal is deleted from Neon meals table
    const checkDelMealRes = await query('SELECT * FROM meals WHERE id = $1', [createdMealId]);
    assert(checkDelMealRes.rows.length === 0, 'Meal deleted from Neon meals table');

    // ----------------------------------------------------
    // TEST SECTION 5: Authentication, Session Expiry & Authorization
    // ----------------------------------------------------
    console.log('\n--- TEST SECTION 5: Authentication & Authorization Security ---');

    // 1. Unauthenticated request without token
    const noTokenRes = await fetch(`${API_BASE}/api/dashboard`);
    assert(noTokenRes.status === 401, 'Request without token rejected with 401 Unauthorized');

    // 2. Request with invalid token
    const invalidTokenRes = await fetch(`${API_BASE}/api/dashboard?token=invalid_tok_99999`);
    assert(invalidTokenRes.status === 401, 'Request with invalid token rejected with 401 Unauthorized');
    const invalidTokenJson = await invalidTokenRes.json();
    assert(invalidTokenJson.code === 'TOKEN_INVALID', 'Invalid token returns TOKEN_INVALID code without fallback');

    // 3. Request with phone number alone
    const phoneTokenRes = await fetch(`${API_BASE}/api/dashboard?token=${encodeURIComponent(testPhone)}`);
    assert(phoneTokenRes.status === 401, 'Request with phone number alone rejected with 401 (phone cannot act as session token)');

    // 4. Test expired session token
    const expiredToken = `tok_expired_${Date.now()}`;
    const expiredTokenHash = hashSessionToken(expiredToken);
    await query(
      `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, last_active_at)
       VALUES ($1, $2, $3, NOW() - interval '2 hours', NOW() - interval '2 days', NOW())`,
      [`sess_exp_${Date.now()}`, testUserId, expiredTokenHash]
    );
    const expRes = await fetch(`${API_BASE}/api/dashboard?token=${expiredToken}`);
    assert(expRes.status === 401, 'Expired session token strictly rejected with 401 Unauthorized');

    // 5. Test revoked session token
    const revokedToken = `tok_revoked_${Date.now()}`;
    const revokedTokenHash = hashSessionToken(revokedToken);
    await query(
      `INSERT INTO sessions (id, user_id, token_hash, expires_at, revoked_at, created_at, last_active_at)
       VALUES ($1, $2, $3, NOW() + interval '30 days', NOW() - interval '1 hour', NOW(), NOW())`,
      [`sess_rev_${Date.now()}`, testUserId, revokedTokenHash]
    );
    const revRes = await fetch(`${API_BASE}/api/dashboard?token=${revokedToken}`);
    assert(revRes.status === 401, 'Revoked session token strictly rejected with 401 Unauthorized');

    // 6. Cross-user isolation (IDOR protection)
    const userB_Id = `usr_test_stage3_B_${Date.now()}`;
    const userB_Phone = `+999000333444`;
    const userB_Token = `tok_userB_${Date.now()}`;
    const userB_TokenHash = hashSessionToken(userB_Token);
    await query(
      `INSERT INTO users (id, name, phone_number, status, is_verified, trial_ends_at, created_at, updated_at)
       VALUES ($1, 'User B', $2, 'trial', true, NOW() + interval '5 days', NOW(), NOW())`,
      [userB_Id, userB_Phone]
    );
    await query(
      `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, last_active_at)
       VALUES ($1, $2, $3, NOW() + interval '30 days', NOW(), NOW())`,
      [`sess_B_${Date.now()}`, userB_Id, userB_TokenHash]
    );

    // User A attempts to view or modify User B by sending User B's ID in params or body
    const idorRes = await fetch(`${API_BASE}/api/dashboard?token=${testToken}&userId=${userB_Id}`);
    const idorJson = await idorRes.json();
    assert(idorRes.status === 200 && idorJson.data?.user?.id === testUserId, 'IDOR test: User A cannot access User B by changing userId query param');

    // User A attempts to log a meal for User B
    const idorMealRes = await fetch(`${API_BASE}/api/dashboard/meal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testToken}`,
      },
      body: JSON.stringify({
        userId: userB_Id,
        name: 'Hacked Meal',
        calories: 500,
        protein: 30,
        carbs: 40,
        fat: 10,
      }),
    });
    const idorMealJson = await idorMealRes.json();
    assert(idorMealRes.status === 200, 'Meal log request processed for authenticated caller');
    const checkMealOwner = await query('SELECT user_id FROM meals WHERE id = $1', [idorMealJson.meal?.id]);
    assert(checkMealOwner.rows[0]?.user_id === testUserId, 'IDOR test: Meal assigned strictly to authenticated User A, NOT User B');

    // ----------------------------------------------------
    // TEST SECTION 6: OTP Security & Parallel Brute Force Protection
    // ----------------------------------------------------
    console.log('\n--- TEST SECTION 6: OTP Security, Concurrency & Reuse Prevention ---');
    const otpUserPhone = `+999000555666`;
    const otpUserId = `usr_otp_test_${Date.now()}`;
    const realOtpCode = '8392';
    const otpCodeHash = hashOtpCode(realOtpCode);

    await query(
      `INSERT INTO users (id, name, phone_number, status, is_verified, otp_code_hash, otp_expires_at, otp_attempts, trial_ends_at, created_at, updated_at)
       VALUES ($1, 'OTP Test User', $2, 'trial', false, $3, NOW() + interval '15 minutes', 0, NOW() + interval '5 days', NOW(), NOW())`,
      [otpUserId, otpUserPhone, otpCodeHash]
    );

    // 1. Test parallel brute-force protection (6 wrong attempts in parallel)
    console.log('  Firing 6 concurrent invalid OTP attempts to test atomic rate limit...');
    const invalidAttempts = await Promise.all(
      [1, 2, 3, 4, 5, 6].map(async () => {
        const res = await fetch(`${API_BASE}/api/auth/verify-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: otpUserPhone, code: '0001' }),
        });
        return res.status;
      })
    );

    const hasRateLimit429 = invalidAttempts.includes(429);
    assert(hasRateLimit429, 'Atomic attempt limit enforced: At least one concurrent request returned 429 Too Many Requests');

    // Reset attempts and set valid code
    await query('UPDATE users SET otp_attempts = 0, otp_code_hash = $1 WHERE id = $2', [otpCodeHash, otpUserId]);

    // 2. Successful verification
    const validVerifyRes = await fetch(`${API_BASE}/api/auth/verify-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: otpUserPhone, code: realOtpCode }),
    });
    const validVerifyJson = await validVerifyRes.json();
    assert(validVerifyRes.status === 200 && validVerifyJson.success === true, 'Valid OTP code verified successfully');
    assert(Boolean(validVerifyJson.token), 'Valid verification returned new session token');

    // 3. Verify OTP code cannot be reused
    const reuseVerifyRes = await fetch(`${API_BASE}/api/auth/verify-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: otpUserPhone, code: realOtpCode }),
    });
    assert(reuseVerifyRes.status === 400, 'Reusing the same OTP code immediately rejected with 400 (one-time use enforced)');

    // Verify OTP was cleared in Neon users table
    const checkClearedOtp = await query('SELECT otp_code_hash, otp_expires_at FROM users WHERE id = $1', [otpUserId]);
    assert(
      checkClearedOtp.rows[0].otp_code_hash === null &&
      checkClearedOtp.rows[0].otp_expires_at === null,
      'OTP hash and expiry are NULL in Neon after successful verification'
    );

    // ----------------------------------------------------
    // TEST SECTION 7: Timezone & Daily Macro Calculations
    // ----------------------------------------------------
    console.log('\n--- TEST SECTION 7: Timezone & Daily Calculation Accuracy ---');
    // Clear prior test meals so we start with a clean slate for timezone calculations
    await query('DELETE FROM meals WHERE user_id = $1', [testUserId]);

    // Log a meal for TODAY
    const todayMealRes = await query(
      `INSERT INTO meals (id, user_id, name, meal_time, meal_type, logged_via, calories, protein_g, carbs_g, fat_g, created_at, updated_at)
       VALUES ($1, $2, 'Today Lunch', NOW(), 'lunch', 'whatsapp_photo', 500, 40, 50, 15, NOW(), NOW()) RETURNING id`,
      [`meal_today_${Date.now()}`, testUserId]
    );

    // Log a meal for 3 DAYS AGO
    await query(
      `INSERT INTO meals (id, user_id, name, meal_time, meal_type, logged_via, calories, protein_g, carbs_g, fat_g, created_at, updated_at)
       VALUES ($1, $2, 'Past Lunch', NOW() - interval '3 days', 'lunch', 'whatsapp_photo', 700, 50, 70, 20, NOW() - interval '3 days', NOW() - interval '3 days')`,
      [`meal_past_${Date.now()}`, testUserId]
    );

    const tzDashRes = await fetch(`${API_BASE}/api/dashboard?token=${testToken}`, {
      headers: { 'x-timezone': 'Asia/Jerusalem' },
    });
    const tzDashJson = await tzDashRes.json();
    console.log('tzDashJson consumed:', tzDashJson.data?.today?.consumed, 'meals:', tzDashJson.data?.today?.meals?.map((m: any) => ({ name: m.name, calories: m.calories })));
    assert(tzDashRes.status === 200, 'Dashboard loaded with x-timezone header');
    assert(tzDashJson.data?.today?.consumed?.calories === 500, 'Today consumed calories equals only today meals (500 kcal, not including 3 days ago)');
    assert(tzDashJson.data?.today?.consumed?.protein === 40, 'Today consumed protein equals only today meals (40g)');
    assert(tzDashJson.data?.history?.length >= 1, 'Past meals grouped into history array');

  } catch (err: any) {
    console.error('Fatal error during test run:', err);
    failed++;
  } finally {
    // Clean up dedicated test data to leave Neon in a pristine state
    console.log('\nCleaning up dedicated test rows in Neon...');
    try {
      await query(`DELETE FROM meals WHERE user_id LIKE 'usr_test_stage3%' OR user_id LIKE 'usr_otp_test%'`);
      await query(`DELETE FROM nutrition_profiles WHERE user_id LIKE 'usr_test_stage3%' OR user_id LIKE 'usr_otp_test%'`);
      await query(`DELETE FROM sessions WHERE user_id LIKE 'usr_test_stage3%' OR user_id LIKE 'usr_otp_test%'`);
      await query(`DELETE FROM users WHERE id LIKE 'usr_test_stage3%' OR id LIKE 'usr_otp_test%'`);
      console.log('Cleanup complete.');
    } catch (cleanupErr: any) {
      console.error('Cleanup error:', cleanupErr.message);
    }
    await closePool();
  }

  console.log('\n====================================================');
  console.log(`📊 TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
