const store = {
  users: [],
  wishlists: [],
  contributions: [],
  campaigns: [
    {
      id: 'cmp_food_01',
      pillar: 'FOOD',
      title: 'Holiday Food Basket Gifting',
      description: 'Send festive food staples directly to families and loved ones.',
      targetAmount: 1500000,
      raisedAmount: 0,
    },
    {
      id: 'cmp_corp_01',
      pillar: 'CORPORATE',
      title: 'Client & Team Appreciation Packs',
      description: 'Curated gifting for partners, clients, and team milestones.',
      targetAmount: 2000000,
      raisedAmount: 0,
    },
    {
      id: 'cmp_char_01',
      pillar: 'CHARITY',
      title: 'Community Care & School Supplies',
      description: 'Support local community drives and essential learning kits.',
      targetAmount: 1000000,
      raisedAmount: 0,
    },
  ],
};

module.exports = store;