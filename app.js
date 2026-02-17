const express = require('express')
const app = express()
app.use(express.json())

const path = require('path')
const dbPath = path.join(__dirname, 'cricketTeam.db')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

let db = null

// Initialize Database and Server
const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })

    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (error) {
    console.log(`DB Error: ${error.message}`)
    process.exit(1)
  }
}

initializeDBAndServer()

// Get all players
app.get('/players/', async (request, response) => {
  const getPlayersQuery = `
    SELECT 
      player_id AS playerId, 
      player_name AS playerName, 
      jersey_number AS jerseyNumber, 
      role 
    FROM cricket_team;`

  const playersList = await db.all(getPlayersQuery)
  response.send(playersList)
})

// Add a new player
app.post('/players/', async (request, response) => {
  const {playerName, jerseyNumber, role} = request.body

  const addPlayerQuery = `
    INSERT INTO cricket_team (player_name, jersey_number, role)
    VALUES ('${playerName}', ${jerseyNumber}, '${role}');`

  await db.run(addPlayerQuery)
  response.send('Player Added to Team')
})

// Get player by ID
app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const getPlayerQuery = `
    SELECT 
      player_id AS playerId, 
      player_name AS playerName, 
      jersey_number AS jerseyNumber, 
      role 
    FROM cricket_team 
    WHERE player_id = ${playerId};`

  const player = await db.get(getPlayerQuery)
  response.send(player)
})

// Update player details
app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const {playerName, jerseyNumber, role} = request.body

  const updatePlayerQuery = `
    UPDATE cricket_team
    SET player_name = '${playerName}', 
        jersey_number = ${jerseyNumber}, 
        role = '${role}'
    WHERE player_id = ${playerId};`

  await db.run(updatePlayerQuery)
  response.send('Player Details Updated')
})

// Delete player
app.delete('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const deleteQuery = `DELETE FROM cricket_team WHERE player_id=${playerId}`

  await db.run(deleteQuery)
  response.send('Player Removed')
})

// Export Express app for testing
module.exports = app
