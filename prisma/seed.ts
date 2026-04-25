import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.trainingAttendance.deleteMany()
  await prisma.matchEvent.deleteMany()
  await prisma.trainingSession.deleteMany()
  await prisma.trophy.deleteMany()
  await prisma.match.deleteMany()
  await prisma.player.deleteMany()
  await prisma.staff.deleteMany()

  const players = await Promise.all([
    prisma.player.create({
      data: {
        firstName: "Erling", lastName: "Haaland", position: "Forward", nationality: "Norway",
        age: 25, jerseyNumber: 9, contractEnd: new Date("2028-06-30"), salary: 375000,
        goals: 38, assists: 8, appearances: 45, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Phil", lastName: "Foden", position: "Midfielder", nationality: "England",
        age: 25, jerseyNumber: 47, contractEnd: new Date("2027-06-30"), salary: 225000,
        goals: 20, assists: 12, appearances: 48, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Kevin", lastName: "De Bruyne", position: "Midfielder", nationality: "Belgium",
        age: 34, jerseyNumber: 17, contractEnd: new Date("2026-06-30"), salary: 400000,
        goals: 10, assists: 18, appearances: 35, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Rodri", lastName: "Hernandez", position: "Midfielder", nationality: "Spain",
        age: 29, jerseyNumber: 16, contractEnd: new Date("2027-06-30"), salary: 300000,
        goals: 8, assists: 10, appearances: 42, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Ruben", lastName: "Dias", position: "Defender", nationality: "Portugal",
        age: 27, jerseyNumber: 3, contractEnd: new Date("2027-06-30"), salary: 200000,
        goals: 2, assists: 3, appearances: 40, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Ederson", lastName: "Moraes", position: "Goalkeeper", nationality: "Brazil",
        age: 31, jerseyNumber: 31, contractEnd: new Date("2026-06-30"), salary: 180000,
        goals: 0, assists: 2, appearances: 38, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Bernardo", lastName: "Silva", position: "Midfielder", nationality: "Portugal",
        age: 30, jerseyNumber: 20, contractEnd: new Date("2026-06-30"), salary: 250000,
        goals: 12, assists: 14, appearances: 44, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Jack", lastName: "Grealish", position: "Forward", nationality: "England",
        age: 30, jerseyNumber: 10, contractEnd: new Date("2027-06-30"), salary: 300000,
        goals: 5, assists: 10, appearances: 30, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "John", lastName: "Stones", position: "Defender", nationality: "England",
        age: 30, jerseyNumber: 5, contractEnd: new Date("2026-06-30"), salary: 220000,
        goals: 3, assists: 2, appearances: 28, status: "Injured"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Kyle", lastName: "Walker", position: "Defender", nationality: "England",
        age: 35, jerseyNumber: 2, contractEnd: new Date("2026-06-30"), salary: 190000,
        goals: 1, assists: 5, appearances: 32, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Jeremy", lastName: "Doku", position: "Forward", nationality: "Belgium",
        age: 23, jerseyNumber: 11, contractEnd: new Date("2028-06-30"), salary: 150000,
        goals: 7, assists: 9, appearances: 36, status: "Active"
      }
    }),
    prisma.player.create({
      data: {
        firstName: "Matheus", lastName: "Nunes", position: "Midfielder", nationality: "Portugal",
        age: 27, jerseyNumber: 27, contractEnd: new Date("2028-06-30"), salary: 120000,
        goals: 3, assists: 6, appearances: 34, status: "Active"
      }
    }),
  ])

  const staffMembers = await Promise.all([
    prisma.staff.create({
      data: {
        firstName: "Pep", lastName: "Guardiola", role: "Manager", department: "Technical",
        nationality: "Spain", email: "pep.guardiola@mancity.com", hireDate: new Date("2016-02-01"),
        salary: 20000000, status: "Active"
      }
    }),
    prisma.staff.create({
      data: {
        firstName: "Mikel", lastName: "Arteta", role: "Assistant Manager", department: "Technical",
        nationality: "Spain", email: "mikel.arteta@mancity.com", hireDate: new Date("2016-07-01"),
        salary: 5000000, status: "Active"
      }
    }),
    prisma.staff.create({
      data: {
        firstName: "Juanma", lastName: "Lillo", role: "Assistant Manager", department: "Technical",
        nationality: "Spain", email: "juanma.lillo@mancity.com", hireDate: new Date("2020-08-01"),
        salary: 3000000, status: "Active"
      }
    }),
    prisma.staff.create({
      data: {
        firstName: "Mario", lastName: "Lemina", role: "Fitness Coach", department: "Medical",
        nationality: "France", email: "fitness@mancity.com", hireDate: new Date("2021-01-15"),
        salary: 2000000, status: "Active"
      }
    }),
    prisma.staff.create({
      data: {
        firstName: "Dr. Daniel", lastName: "Martinez", role: "Head Physio", department: "Medical",
        nationality: "Spain", email: "physio@mancity.com", hireDate: new Date("2017-06-01"),
        salary: 2500000, status: "Active"
      }
    }),
    prisma.staff.create({
      data: {
        firstName: "Sarah", lastName: "Johnson", role: "Performance Analyst", department: "Analytics",
        nationality: "England", email: "analytics@mancity.com", hireDate: new Date("2022-09-01"),
        salary: 1500000, status: "Active"
      }
    }),
  ])

  const trophies = await Promise.all([
    prisma.trophy.create({
      data: {
        name: "Premier League Trophy", competition: "Premier League",
        season: "2024-25", dateWon: new Date("2025-05-25"),
        description: "Manchester City clinched the Premier League title with a record-breaking season."
      }
    }),
    prisma.trophy.create({
      data: {
        name: "Champions League Trophy", competition: "UEFA Champions League",
        season: "2024-25", dateWon: new Date("2025-05-31"),
        description: "City lifted the Champions League for the second time in club history."
      }
    }),
    prisma.trophy.create({
      data: {
        name: "FA Cup Trophy", competition: "FA Cup",
        season: "2024-25", dateWon: new Date("2025-05-17"),
        description: "City secured the FA Cup with a dominant final performance."
      }
    }),
    prisma.trophy.create({
      data: {
        name: "Premier League Trophy", competition: "Premier League",
        season: "2023-24", dateWon: new Date("2024-05-19"),
        description: "Manchester City won their 8th Premier League title, making history."
      }
    }),
    prisma.trophy.create({
      data: {
        name: "Club World Cup", competition: "FIFA Club World Cup",
        season: "2024-25", dateWon: new Date("2025-02-15"),
        description: "City became world champions for the first time."
      }
    }),
    prisma.trophy.create({
      data: {
        name: "Carabao Cup Trophy", competition: "Carabao Cup",
        season: "2024-25", dateWon: new Date("2025-03-02"),
        description: "City won the League Cup for a record-extending time."
      }
    }),
    prisma.trophy.create({
      data: {
        name: "Community Shield", competition: "Community Shield",
        season: "2024-25", dateWon: new Date("2024-08-10"),
        description: "City started the season with a Community Shield victory."
      }
    }),
  ])

  const matches = await Promise.all([
    prisma.match.create({
      data: {
        opponent: "Liverpool", competition: "Premier League",
        matchDate: new Date("2025-08-17"), venue: "Etihad Stadium", isHome: true,
        scoreFor: 2, scoreAgainst: 1, result: "Win", mvpPlayer: "Erling Haaland"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Arsenal", competition: "Premier League",
        matchDate: new Date("2025-09-14"), venue: "Emirates Stadium", isHome: false,
        scoreFor: 3, scoreAgainst: 2, result: "Win", mvpPlayer: "Phil Foden"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Chelsea", competition: "Premier League",
        matchDate: new Date("2025-09-21"), venue: "Etihad Stadium", isHome: true,
        scoreFor: 4, scoreAgainst: 0, result: "Win", mvpPlayer: "Erling Haaland"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Real Madrid", competition: "UEFA Champions League",
        matchDate: new Date("2025-10-01"), venue: "Etihad Stadium", isHome: true,
        scoreFor: 2, scoreAgainst: 1, result: "Win", mvpPlayer: "Kevin De Bruyne"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Tottenham Hotspur", competition: "Premier League",
        matchDate: new Date("2025-10-19"), venue: "Etihad Stadium", isHome: true,
        scoreFor: 1, scoreAgainst: 1, result: "Draw", mvpPlayer: "Rodri Hernandez"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Manchester United", competition: "Premier League",
        matchDate: new Date("2025-12-14"), venue: "Old Trafford", isHome: false,
        scoreFor: 3, scoreAgainst: 1, result: "Win", mvpPlayer: "Phil Foden"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Bayern Munich", competition: "UEFA Champions League",
        matchDate: new Date("2025-11-05"), venue: "Allianz Arena", isHome: false,
        scoreFor: 0, scoreAgainst: 1, result: "Loss", mvpPlayer: "Ederson Moraes"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Newcastle United", competition: "FA Cup",
        matchDate: new Date("2026-01-11"), venue: "Etihad Stadium", isHome: true,
        scoreFor: 5, scoreAgainst: 0, result: "Win", mvpPlayer: "Erling Haaland"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Aston Villa", competition: "Premier League",
        matchDate: new Date("2026-01-25"), venue: "Etihad Stadium", isHome: true,
        scoreFor: 2, scoreAgainst: 0, result: "Win", mvpPlayer: "Bernardo Silva"
      }
    }),
    prisma.match.create({
      data: {
        opponent: "Everton", competition: "Premier League",
        matchDate: new Date("2026-03-15"), venue: "Goodison Park", isHome: false,
        scoreFor: 3, scoreAgainst: 1, result: "Win", mvpPlayer: "Jeremy Doku"
      }
    }),
  ])

  const trainingSessions = await Promise.all([
    prisma.trainingSession.create({
      data: {
        sessionDate: new Date("2026-03-28T09:00:00"), sessionType: "Tactical",
        duration: 90, location: "Etihad Training Complex", coach: "Pep Guardiola",
        description: "Tactical preparation for upcoming Premier League fixture."
      }
    }),
    prisma.trainingSession.create({
      data: {
        sessionDate: new Date("2026-03-29T10:00:00"), sessionType: "Fitness",
        duration: 75, location: "Etihad Training Complex", coach: "Mario Lemina",
        description: "High-intensity fitness session focusing on endurance."
      }
    }),
    prisma.trainingSession.create({
      data: {
        sessionDate: new Date("2026-03-30T09:30:00"), sessionType: "Match Preparation",
        duration: 120, location: "Etihad Stadium", coach: "Pep Guardiola",
        description: "Full squad match preparation with set-piece practice."
      }
    }),
  ])

  for (const session of trainingSessions) {
    for (const player of players) {
      const isPresent = player.status !== "Injured" || Math.random() > 0.5
      await prisma.trainingAttendance.create({
        data: {
          trainingSessionId: session.id,
          playerId: player.id,
          present: isPresent,
          notes: !isPresent ? "Injury recovery" : null
        }
      })
    }
  }

  await Promise.all([
    // Liverpool match events
    prisma.matchEvent.create({
      data: { matchId: matches[0].id, playerId: players[0].id, eventType: "Goal", minute: 23 }
    }),
    prisma.matchEvent.create({
      data: { matchId: matches[0].id, playerId: players[1].id, eventType: "Goal", minute: 67 }
    }),
    // Arsenal match events
    prisma.matchEvent.create({
      data: { matchId: matches[1].id, playerId: players[0].id, eventType: "Goal", minute: 12 }
    }),
    prisma.matchEvent.create({
      data: { matchId: matches[1].id, playerId: players[1].id, eventType: "Goal", minute: 55 }
    }),
    prisma.matchEvent.create({
      data: { matchId: matches[1].id, playerId: players[2].id, eventType: "Assist", minute: 55 }
    }),
    // Chelsea match
    prisma.matchEvent.create({
      data: { matchId: matches[2].id, playerId: players[0].id, eventType: "Goal", minute: 15 }
    }),
    prisma.matchEvent.create({
      data: { matchId: matches[2].id, playerId: players[0].id, eventType: "Goal", minute: 34 }
    }),
    prisma.matchEvent.create({
      data: { matchId: matches[2].id, playerId: players[1].id, eventType: "Goal", minute: 60 }
    }),
    prisma.matchEvent.create({
      data: { matchId: matches[2].id, playerId: players[6].id, eventType: "Goal", minute: 78 }
    }),
  ])

  console.log("✅ Database seeded successfully!")
  console.log(`  - ${players.length} players`)
  console.log(`  - ${staffMembers.length} staff members`)
  console.log(`  - ${trophies.length} trophies`)
  console.log(`  - ${matches.length} matches`)
  console.log(`  - ${trainingSessions.length} training sessions`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
