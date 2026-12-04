const { prisma, addUser, addTrack, rateTrack, findTracksByAvg, renameTrack, changeScore } = require('./lab3_queries');

function show(rows) {
  for (const r of rows) {
    console.log(r.title + ': ' + r.avg);
  }
}

async function run() {
  const user = await addUser('Test User', 'test@example.com', 'hash_stub');
  const t1 = await addTrack('When the Sun Hits', 'Slowdive', 'Souvlaki');
  const t2 = await addTrack('Stay in Bed for Days', 'Ricky Eat Acid', 'You Get Sick; You Regret Things');
  await rateTrack(user.id, t1.id, {
    'Інструментальність': 7.0,
    'Виконання': 8.0,
    'Зміст': 3.0,
    'Атмосфера': 9.0,
    'Структура': 9.0,
    'Оригінальність': 10.0,
    'Повторюваність': 10.0,
  }, []);
  await rateTrack(user.id, t2.id, {
    'Інструментальність': 10.0,
    'Атмосфера': 9.5,
    'Структура': 9.0,
    'Оригінальність': 9.5,
    'Повторюваність': 9.5,
  }, ['Виконання', 'Зміст']);
  console.log('Середні бали всіх треків:');
  show(await findTracksByAvg(user.id, 1));
  console.log('Треки з балом від 8.5:');
  show(await findTracksByAvg(user.id, 8.5));
  await changeScore(user.id, t1.id, 'Зміст', 10.0);
  console.log('Після зміни Зміст у When the Sun Hits на 10.0:');
  show(await findTracksByAvg(user.id, 1));
  await renameTrack(t1.id, 'Dagger');
  console.log('Після зміни назви треку:');
  show(await findTracksByAvg(user.id, 1));
  try {
    await changeScore(user.id, t1.id, 'Атмосфера', 11.0);
  } catch (e) {
    console.log('Оцінка 11.0 відхилена:');
    console.log(e.message);
  }
  try {
    await addTrack('Stay in Bed for Days', 'Ricky Eat Acid', 'You Get Sick; You Regret Things');
  } catch (e) {
    console.log('Дублікат треку в альбомі, код помилки:', e.code);
  }
}

run()
  .catch((e) => console.log(e))
  .finally(() => prisma.$disconnect());