import { test, expect } from '@jest/globals'

// Unit Testable Function

function isValidUser(user) {
    return Boolean(
        user.name && user.email &&
        user.email.includes('@')
    )
}

// Test 1: Valid User

test('Valid User', () => {

    const result = isValidUser({
        name: 'thivya',
        email: 'thivyasriee.sm2025cce@sece.ac.in'
    })

    expect(result).toBe(true)
})


  