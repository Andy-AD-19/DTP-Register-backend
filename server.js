require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const expressSanitizer = require('express-sanitizer')
const mongoSanitize = require('mongo-sanitize')
const errorHandler = require('./middleware/error')

const app = express()
const dns = require('dns')

dns.setDefaultResultOrder('ipv4first')
app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(expressSanitizer()) // Replaces xss-clean
app.use((req, res, next) => {
	req.body = mongoSanitize(req.body) // Sanitize MongoDB injections
	next()
})

app.use('/api/auth', require('./routes/auth'))
app.use('/api/dtps', require('./routes/dtps'))
app.use('/api/profile', require('./routes/profile'))
app.use('/api/stats', require('./routes/stats'))

app.use(errorHandler)

mongoose
	.connect(process.env.MONGO_URI)
	.then(() => {
		app.listen(process.env.PORT, () =>
			console.log(`Server on port ${process.env.PORT}`)
		)
	})
	.catch((err) => console.error(err))
