// convex/campaigns.ts
import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

// Get all campaigns for the currently logged-in user (as a DM)
export const get = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error('You must be logged in to view campaigns.');
    }

    // We'll need to get the user record from our users table
    // For now, let's just return an empty array if not found
    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) {
      return [];
    }

    return ctx.db
      .query('campaigns')
      .withIndex('by_dmId', (q) => q.eq('dmId', user._id))
      .collect();
  },
});

// Create a new campaign
export const create = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error('You must be logged in to create a campaign.');
    }

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) {
      // We'll handle user creation via webhooks later
      throw new Error('User not found in database.');
    }

    const campaignId = await ctx.db.insert('campaigns', {
      name: args.name,
      dmId: user._id, // Use the real user ID!
    });

    return campaignId;
  },
});
