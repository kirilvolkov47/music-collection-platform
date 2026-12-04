const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addUser(name, email, passwordHash) {
  return prisma.user.create({ data: { name, email, passwordHash } });
}

async function addTrack(title, artistName, albumTitle) {
  const artist = await prisma.artist.upsert({
    where: { name: artistName },
    update: {},
    create: { name: artistName },
  });
  let album = await prisma.album.findFirst({
    where: { title: albumTitle, artists: { some: { artistId: artist.id } } },
  });
  if (!album) {
    album = await prisma.album.create({
      data: { title: albumTitle, artists: { create: { artistId: artist.id } } },
    });
  }
  return prisma.track.create({ data: { title, albumId: album.id } });
}

async function rateTrack(userId, trackId, scores, offList) {
  const criteria = await prisma.criterion.findMany();
  const rows = criteria.map((c) => {
    const off = offList.includes(c.name);
    return { userId, trackId, criterionId: c.id, score: off ? null : scores[c.name], isActive: !off };
  });
  return prisma.rating.createMany({ data: rows });
}

async function findTracksByAvg(userId, minAvg) {
  const groups = await prisma.rating.groupBy({
    by: ['trackId'],
    where: { userId, isActive: true },
    _avg: { score: true },
    having: { score: { _avg: { gte: minAvg } } },
    orderBy: { _avg: { score: 'desc' } },
  });
  // console.log(groups);
  const result = [];
  for (const g of groups) {
    const track = await prisma.track.findUnique({ where: { id: g.trackId } });
    result.push({ title: track.title, avg: Number(g._avg.score).toFixed(1) });
  }
  return result;
}

async function renameTrack(trackId, newTitle) {
  return prisma.track.update({ where: { id: trackId }, data: { title: newTitle } });
}

async function changeScore(userId, trackId, criterionName, newScore) {
  const criterion = await prisma.criterion.findUnique({ where: { name: criterionName } });
  return prisma.rating.update({
    where: { userId_trackId_criterionId: { userId, trackId, criterionId: criterion.id } },
    data: { score: newScore },
  });
}

module.exports = { prisma, addUser, addTrack, rateTrack, findTracksByAvg, renameTrack, changeScore };