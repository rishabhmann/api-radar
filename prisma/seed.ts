import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { AuthType, PrismaClient } from '../generated/prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const README_URL =
  'https://raw.githubusercontent.com/public-apis/public-apis/master/README.md';

// Matches: | [Name](link) | Description | Auth | HTTPS | CORS |
const ROW_REGEX =
  /^\|\s*\[(.+?)\]\((.+?)\)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|$/;

function mapAuthType(auth: string): AuthType {
  const a = auth.toLowerCase();
  if (a.includes('apikey')) return AuthType.API_KEY;
  if (a.includes('oauth')) return AuthType.OAUTH;
  if (a.includes('user-agent')) return AuthType.USER_AGENT;
  return AuthType.NONE;
}

async function main() {
  const res = await fetch(README_URL);
  const text = await res.text();
  const lines = text.split('\n');

  let currentCategory = 'Uncategorized';
  const apis: {
    name: string;
    link: string;
    description: string;
    category: string;
    authType: AuthType;
    isHttps: boolean;
  }[] = [];

  for (const line of lines) {
    if (line.startsWith('### ')) {
      currentCategory = line.replace('### ', '').trim();
      continue;
    }
    const match = line.match(ROW_REGEX);
    if (!match) continue;

    const [, name, link, description, auth, https] = match;
    if (name === 'API') continue; // skips the header row itself

    apis.push({
      name: name.trim(),
      link: link.trim(),
      description: description.trim(),
      category: currentCategory,
      authType: mapAuthType(auth),
      isHttps: https.trim().toLowerCase() === 'yes',
    });
  }

  console.log(`Parsed ${apis.length} APIs. Inserting...`);

  const result = await prisma.api.createMany({
    data: apis,
    skipDuplicates: true,
  });

  console.log(`Inserted ${result.count} new APIs.`);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
