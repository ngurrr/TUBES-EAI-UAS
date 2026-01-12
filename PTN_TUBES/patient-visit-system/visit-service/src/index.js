const { ApolloServer, gql } = require('apollo-server');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

const typeDefs = gql(fs.readFileSync(path.join(__dirname, 'schema.graphql'), 'utf8'));

const resolvers = {
    Query: {
        visits: async () => {
            return prisma.visit.findMany();
        },
        visit: async (_, { id }) => {
            return prisma.visit.findUnique({ where: { id } });
        }
    },
    Visit: {
        visit_date: (parent) => parent.visit_date.toISOString()
    },
    Mutation: {
        createVisit: async (_, { patient_id, complaint, diagnosis }) => {
            return prisma.visit.create({
                data: {
                    patient_id,
                    complaint,
                    diagnosis
                }
            });
        }
    }
};

const server = new ApolloServer({ typeDefs, resolvers });

server.listen({ port: 4002 }).then(({ url }) => {
    console.log(`🚀 Visit Service ready at ${url}`);
});
