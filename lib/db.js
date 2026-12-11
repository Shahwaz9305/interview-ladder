import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is not set')

let clientPromise
if (process.env.NODE_ENV === 'development') {
  // reuse one connection across hot reloads
  globalThis._mongo ??= new MongoClient(uri).connect()
  clientPromise = globalThis._mongo
} else {
  clientPromise = new MongoClient(uri).connect()
}

export async function getDb() {
  return (await clientPromise).db('prepsite')
}