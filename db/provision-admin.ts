import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
dotenv.config()
import crypto from 'node:crypto'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { eq, and } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'
import { getDb, schema } from './index'

async function readSecretMasked(promptText: string): Promise<string> {
  if (!input.isTTY || !output.isTTY) {
    const rl = readline.createInterface({ input, output })
    try {
      const answer = await rl.question(promptText)
      return answer.trim()
    } finally {
      rl.close()
    }
  }

  return new Promise((resolve, reject) => {
    output.write(promptText)
    let value = ''

    const wasRaw = input.isRaw
    input.setRawMode(true)
    input.resume()
    input.setEncoding('utf8')

    const cleanup = () => {
      input.removeListener('data', onData)
      if (input.isTTY) input.setRawMode(Boolean(wasRaw))
      input.pause()
      output.write('\n')
    }

    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          cleanup()
          resolve(value.trim())
          return
        }
        if (ch === '\u0003') {
          // Ctrl+C
          cleanup()
          reject(new Error('Aborted by user.'))
          return
        }
        if (ch === '\u007f' || ch === '\b') {
          // Backspace
          if (value.length > 0) {
            value = value.slice(0, -1)
            output.write('\b \b')
          }
          continue
        }
        if (ch >= ' ') {
          value += ch
          output.write('*')
        }
      }
    }

    input.on('data', onData)
  })
}

async function provisionAdmin() {
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
  if (!email) {
    throw new Error('ADMIN_EMAIL must be set in .env.local before running provision-admin.')
  }

  const resetFlag = process.argv.includes('--reset-password')
  const db = getDb()

  // Check whether an administrator account already exists before prompting
  const existingUsers = await db
    .select({
      id: schema.user.id,
      email: schema.user.email,
      role: schema.user.role,
      emailVerified: schema.user.emailVerified,
    })
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1)

  if (existingUsers.length > 0 && !resetFlag) {
    console.log(
      `Admin account already exists for ${email} (role=${existingUsers[0].role}). No duplicate created.`
    )
    console.log('If you need to rotate the password, re-run with: npm run db:provision-admin -- --reset-password')
    return
  }

  const existingAdmins = await db
    .select({ id: schema.user.id, email: schema.user.email })
    .from(schema.user)
    .where(eq(schema.user.role, 'admin'))

  if (existingAdmins.length > 0 && existingUsers.length === 0) {
    throw new Error(
      `Refusing to create a second admin account. An admin user already exists (${existingAdmins[0].email}).`
    )
  }

  let password = process.env.ADMIN_PASSWORD?.trim() ?? ''
  if (!password) {
    password = await readSecretMasked(`Enter admin password for ${email} (min 10 chars, hidden): `)
    if (password.length < 10) {
      throw new Error('Admin password must be at least 10 characters long.')
    }
    const confirm = await readSecretMasked('Confirm admin password: ')
    if (password !== confirm) {
      throw new Error('Passwords do not match. Nothing was written to Neon.')
    }
  } else if (password.length < 10) {
    throw new Error('Admin password must be at least 10 characters long.')
  }

  if (password.length > 128) {
    throw new Error('Admin password must be 128 characters or fewer.')
  }

  const name = process.env.ADMIN_NAME?.trim() || 'Siddhi Vinayak'
  const passwordHash = await hashPassword(password)
  const now = new Date()

  let userId: string

  if (existingUsers.length > 0) {
    userId = existingUsers[0].id
    await db
      .update(schema.user)
      .set({ name, role: 'admin', emailVerified: true, updatedAt: now })
      .where(eq(schema.user.id, userId))
    console.log(`Updated existing admin user: ${email}`)
  } else {
    userId = crypto.randomUUID()
    await db.insert(schema.user).values({
      id: userId,
      name,
      email,
      emailVerified: true,
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    })
    console.log(`Created admin user: ${email}`)
  }

  const existingAccount = await db
    .select({ id: schema.account.id })
    .from(schema.account)
    .where(and(eq(schema.account.userId, userId), eq(schema.account.providerId, 'credential')))
    .limit(1)

  if (existingAccount.length > 0) {
    await db
      .update(schema.account)
      .set({ password: passwordHash, updatedAt: now })
      .where(eq(schema.account.id, existingAccount[0].id))
    console.log('Updated credential password hash.')
  } else {
    await db.insert(schema.account).values({
      id: crypto.randomUUID(),
      accountId: userId,
      providerId: 'credential',
      userId,
      password: passwordHash,
      createdAt: now,
      updatedAt: now,
    })
    console.log('Created credential account for admin.')
  }

  console.log('Admin provisioning complete. Verify sign-in at http://localhost:3000/admin/login')
}

provisionAdmin().catch((err) => {
  console.error('Admin provisioning failed:', err.message || err)
  process.exit(1)
})
