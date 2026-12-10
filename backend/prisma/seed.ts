import { Category, PrismaClient, Status } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const reports = [
  { title: 'Burst pipe on Mwito Road', description: 'Water has been flowing onto the road for two days and wasting supply.', category: Category.WATER, status: Status.OPEN, location: 'Kahawa West, Nairobi', latitude: -1.1825, longitude: 36.9267, createdAt: daysAgo(1) },
  { title: 'No water for a week in Langas', description: 'Our estate has had no running water since last Monday, residents are buying from vendors.', category: Category.WATER, status: Status.IN_PROGRESS, location: 'Langas, Eldoret', latitude: 0.5143, longitude: 35.2698, createdAt: daysAgo(6) },
  { title: 'Leaking main pipe near Eastleigh', description: 'A large leak beside the stage has turned the roadside into a pool.', category: Category.WATER, status: Status.RESOLVED, location: 'Eastleigh, Nairobi', latitude: -1.2741, longitude: 36.8517, createdAt: daysAgo(12) },
  { title: 'Contaminated borehole water', description: 'Water from the community borehole is brown and smells bad after the rains.', category: Category.WATER, status: Status.OPEN, location: 'Huruma, Eldoret', latitude: 0.5304, longitude: 35.2886, createdAt: daysAgo(3) },
  { title: 'Garbage not collected for 3 weeks', description: 'Rubbish is piling up at the corner and attracting flies and stray dogs.', category: Category.WASTE, status: Status.OPEN, location: 'Kayole, Nairobi', latitude: -1.2754, longitude: 36.9142, createdAt: daysAgo(2) },
  { title: 'Illegal dumping beside the river', description: 'People dump construction waste and plastic next to the river every night.', category: Category.WASTE, status: Status.IN_PROGRESS, location: 'Mathare, Nairobi', latitude: -1.2597, longitude: 36.8586, createdAt: daysAgo(8) },
  { title: 'Overflowing market bins', description: 'The bins at the market are overflowing and the smell is affecting traders.', category: Category.WASTE, status: Status.RESOLVED, location: 'Kapsoya, Eldoret', latitude: 0.5421, longitude: 35.3012, createdAt: daysAgo(15) },
  { title: 'Burning of waste near school', description: 'Rubbish is burned daily behind the primary school and the smoke reaches classrooms.', category: Category.WASTE, status: Status.OPEN, location: 'Pioneer, Eldoret', latitude: 0.5189, longitude: 35.2754, createdAt: daysAgo(4) },
  { title: 'Flooded road after heavy rain', description: 'The road becomes impassable whenever it rains because the drain is blocked.', category: Category.FLOODING, status: Status.OPEN, location: 'Mukuru kwa Njenga, Nairobi', latitude: -1.3156, longitude: 36.8734, createdAt: daysAgo(1) },
  { title: 'Blocked drainage causing flooding', description: 'Water enters shops on the main street each time it rains because the culvert is full of mud.', category: Category.FLOODING, status: Status.IN_PROGRESS, location: 'Kiambu Road, Nairobi', latitude: -1.2142, longitude: 36.8458, createdAt: daysAgo(9) },
  { title: 'River bank overflowing', description: 'The river burst its banks and water is reaching homes near the bridge.', category: Category.FLOODING, status: Status.RESOLVED, location: 'Kimumu, Eldoret', latitude: 0.5013, longitude: 35.2915, createdAt: daysAgo(20) },
  { title: 'Huge pothole on the highway', description: 'A deep pothole near the junction is damaging vehicles and causing accidents.', category: Category.ROADS, status: Status.OPEN, location: 'Thika Road, Nairobi', latitude: -1.2195, longitude: 36.8884, createdAt: daysAgo(5) },
  { title: 'Streetlights not working', description: 'All streetlights on this road have been off for a month and it is unsafe at night.', category: Category.ROADS, status: Status.IN_PROGRESS, location: 'West Indies, Eldoret', latitude: 0.5201, longitude: 35.2688, createdAt: daysAgo(7) },
  { title: 'Damaged bridge railing', description: 'The railing on the footbridge has collapsed and children cross it to school.', category: Category.ROADS, status: Status.RESOLVED, location: 'Ngong Road, Nairobi', latitude: -1.2995, longitude: 36.7852, createdAt: daysAgo(18) },
  { title: 'Missing manhole cover', description: 'An open manhole beside the pavement is a danger to pedestrians and motorbikes.', category: Category.ROADS, status: Status.OPEN, location: 'Eldoret CBD', latitude: 0.5143, longitude: 35.2698, createdAt: daysAgo(2) },
  { title: 'Overgrown bushes hiding criminals', description: 'Thick bushes along the footpath make people afraid to walk home after dark.', category: Category.OTHER, status: Status.OPEN, location: 'Umoja, Nairobi', latitude: -1.2822, longitude: 36.8979, createdAt: daysAgo(10) },
  { title: 'Public toilet locked and unusable', description: 'The only public toilet at the stage has been locked for months.', category: Category.OTHER, status: Status.IN_PROGRESS, location: 'Kipchoge Stage, Eldoret', latitude: 0.5262, longitude: 35.2703, createdAt: daysAgo(11) },
  { title: 'Broken playground equipment', description: 'The swings and slide at the estate playground are broken and have sharp edges.', category: Category.OTHER, status: Status.RESOLVED, location: 'South B, Nairobi', latitude: -1.3098, longitude: 36.8352, createdAt: daysAgo(25) },
];

async function main() {
  const email = process.env.ADMIN_EMAIL ?? 'admin@fixit.com';
  const password = process.env.ADMIN_PASSWORD ?? 'Admin@12345';
  const passwordHash = await bcrypt.hash(password, 10);

  // upsert = create if missing, update if it exists, so the seed can be re-run safely
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash, role: 'ADMIN' },
  });
  console.log(`Admin ready: ${email}`);

  // Only add sample reports when the table is empty, so re-running never duplicates them
  const existing = await prisma.report.count();
  if (existing === 0) {
    await prisma.report.createMany({ data: reports });
    console.log(`Seeded ${reports.length} reports`);
  } else {
    console.log(`Skipped reports: ${existing} already in the database`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());