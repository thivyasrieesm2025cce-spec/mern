import request from 'supertest'
import { test, expect } from '@jest/globals'

const api = request.agent('http://localhost:5000')

const user = {
    name: 'Thivya',
    email: `test${Date.now()}@gmail.com`,
    password: 'Test@123'
}

// Test 1: POST - Register User

test('POST - Register User', async () => {

    const result = await api
        .post('/api/auth/register')
        .send(user)

    expect(result.statusCode).toBe(201)
})

// Test 2: POST - Login User

test('POST - Login User', async () => {

    const result = await api
        .post('/api/auth/login')
        .send({
            email: user.email,
            password: user.password
        })

    expect(result.statusCode).toBe(200)
})

// Test 3: GET - Get Users

test('GET - Get Users', async () => {

    const result = await api
        .get('/api/users')

    expect(result.statusCode).toBe(200)
})

// Test 4: PUT - Update User

test('PUT - Update User', async () => {

    const result = await api
        .put('/api/users/profile')
        .send({
            name: 'Sriee'
        })

    expect(result.statusCode).toBe(200)
})

// Test 5: DELETE - Delete User

test('DELETE - Delete User', async () => {

    const result = await api
        .delete('/api/users/account')

    expect(result.statusCode).toBe(200)
})