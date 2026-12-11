import { readFile } from 'node:fs/promises'

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'

const requiredVariables = [
  'CLOUDFLARE_ENDPOINT',
  'CLOUDFLARE_ACCESS_KEY_ID',
  'CLOUDFLARE_SECRET_ACCESS_KEY',
  'CLOUDFLARE_BUCKET_NAME',
  'CLOUDFLARE_PUBLIC_URL',
]

function getEnvFileArgument(argv) {
  const namedArgument = argv.find((argument) =>
    argument.startsWith('--env-file='),
  )
  if (namedArgument) return namedArgument.slice('--env-file='.length)

  const namedIndex = argv.indexOf('--env-file')
  if (namedIndex >= 0 && argv[namedIndex + 1]) return argv[namedIndex + 1]

  const positionalArgument = argv.find((argument) => !argument.startsWith('--'))
  return positionalArgument || '.env'
}

function parseEnvValue(rawValue) {
  const value = rawValue.trim()
  if (!value) return ''

  const quote = value[0]
  if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
    return value.slice(1, -1)
  }

  return value.replace(/\s+#.*$/, '').trim()
}

async function loadEnvFile(filePath) {
  let content
  try {
    content = await readFile(filePath, 'utf8')
  } catch (error) {
    throw new Error(
      `Não foi possível ler o arquivo de ambiente "${filePath}": ${error.message}`,
    )
  }

  for (const line of content.split(/\r?\n/)) {
    const trimmedLine = line.trim()
    if (!trimmedLine || trimmedLine.startsWith('#')) continue

    const match = trimmedLine.match(
      /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/,
    )
    if (!match) continue

    const [, name, rawValue] = match
    if (process.env[name] === undefined) {
      process.env[name] = parseEnvValue(rawValue)
    }
  }
}

function maskValue(value) {
  if (!value) return '(vazio)'
  if (value.length <= 8) return '********'
  return `${value.slice(0, 4)}****${value.slice(-4)}`
}

async function validatePublicUrl(publicUrl, key) {
  const url = new URL(publicUrl)
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/${key}`

  const response = await fetch(url, {
    signal: AbortSignal.timeout(10_000),
  })

  return { url: url.toString(), status: response.status, ok: response.ok }
}

async function main() {
  if (
    process.argv.slice(2).includes('--help') ||
    process.argv.slice(2).includes('-h')
  ) {
    console.log(
      [
        'Teste de conectividade Cloudflare R2 / S3',
        '',
        'Uso:',
        '  npm run test:r2',
        '  node scripts/test-r2.mjs --env-file=.env.production',
        '  node scripts/test-r2.mjs .env.production',
      ].join('\n'),
    )
    return
  }

  const envFile = getEnvFileArgument(process.argv.slice(2))
  await loadEnvFile(envFile)

  const missing = requiredVariables.filter((name) => !process.env[name]?.trim())
  if (missing.length > 0) {
    throw new Error(`Variáveis ausentes em "${envFile}": ${missing.join(', ')}`)
  }

  for (const name of [
    'CLOUDFLARE_ENDPOINT',
    'CLOUDFLARE_ACCESS_KEY_ID',
    'CLOUDFLARE_SECRET_ACCESS_KEY',
    'CLOUDFLARE_BUCKET_NAME',
    'CLOUDFLARE_PUBLIC_URL',
  ]) {
    console.log(
      `${name}: ${
        name.includes('SECRET') || name.includes('ACCESS_KEY')
          ? maskValue(process.env[name])
          : process.env[name]
      }`,
    )
  }

  const endpoint = new URL(process.env.CLOUDFLARE_ENDPOINT)
  const publicUrl = new URL(process.env.CLOUDFLARE_PUBLIC_URL)
  const bucket = process.env.CLOUDFLARE_BUCKET_NAME

  const client = new S3Client({
    region: 'us-east-1',
    endpoint: endpoint.toString(),
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_ACCESS_KEY_ID,
      secretAccessKey: process.env.CLOUDFLARE_SECRET_ACCESS_KEY,
    },
    forcePathStyle: true,
  })

  const testKey = `r2-tests/connection-${Date.now()}.txt`
  const testContent = `R2/S3 connection test - ${new Date().toISOString()}`

  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }))
    console.log(`✅ Bucket acessível: ${bucket}`)

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: testKey,
        Body: testContent,
        ContentType: 'text/plain',
      }),
    )
    console.log(`✅ Upload realizado: ${testKey}`)

    await client.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: testKey,
      }),
    )
    console.log('✅ Objeto localizado no storage')

    const downloaded = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: testKey,
      }),
    )
    const downloadedContent = await downloaded.Body.transformToString()
    if (downloadedContent !== testContent) {
      throw new Error('O conteúdo baixado não corresponde ao conteúdo enviado.')
    }
    console.log('✅ Download e integridade confirmados')

    const publicTest = await validatePublicUrl(publicUrl.toString(), testKey)
    if (publicTest.ok) {
      console.log(`✅ URL pública acessível: ${publicTest.url}`)
    } else {
      console.warn(
        `⚠️ URL pública respondeu HTTP ${publicTest.status}: ${publicTest.url}`,
      )
    }
  } finally {
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: testKey,
      }),
    )
    client.destroy()
    console.log(`🧹 Arquivo de teste removido: ${testKey}`)
  }
}

main().catch((error) => {
  console.error(`❌ Falha no teste R2/S3: ${error.message}`)
  process.exitCode = 1
})
