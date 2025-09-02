// convex/schema.ts
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // Users table to store data that syncs with Clerk
  users: defineTable({
    name: v.string(),
    // This is the Clerk user ID
    clerkId: v.string(),
  }).index('by_clerk_id', ['clerkId']),

  // All the campaigns
  campaigns: defineTable({
    name: v.string(),
    // The user ID of the Dungeon Master
    dmId: v.id('users'),
  }).index('by_dmId', ['dmId']),

  // A join table to link users (players) to campaigns
  campaignMembers: defineTable({
    userId: v.id('users'),
    campaignId: v.id('campaigns'),
  })
    .index('by_campaignId', ['campaignId'])
    .index('by_userId', ['userId']),

  // The characters within a campaign
  characters: defineTable({
    name: v.string(),
    hp: v.number(),
    maxHp: v.number(),
    armorClass: v.number(),
    // Link back to the user who controls this character
    userId: v.id('users'),
    // Link to the campaign this character belongs to
    campaignId: v.id('campaigns'),
  }).index('by_campaignId', ['campaignId']),
});
