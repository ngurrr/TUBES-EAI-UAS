const { ApolloServer, gql } = require('apollo-server');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

const typeDefs = gql(fs.readFileSync(path.join(__dirname, 'schema.graphql'), 'utf8'));

const resolvers = {
    Query: {
        patients: async () => {
            return prisma.patient.findMany();
        },
        patient: async (_, { id }) => {
            return prisma.patient.findUnique({ where: { id } });
        }
    },
    Patient: {
        birth_date: (parent) => parent.birth_date.toISOString().split('T')[0],
        created_at: (parent) => parent.created_at.toISOString()
    },
    Mutation: {
        createPatient: async (_, { name, birth_date, gender, address }) => {
            return prisma.patient.create({
                data: {
                    name,
                    birth_date: new Date(birth_date),
                    gender,
                    address
                }
            });
        }
    }
};

const server = new ApolloServer({ typeDefs, resolvers });

server.listen({ port: 4001 }).then(({ url }) => {
    console.log(`🚀 Patient Service ready at ${url}`);
});
