/**
 * Levels as plain data.
 *
 * bpm    Speed of the music. Packs fly up on the beat.
 * orders The crates to fill, one after the other.
 *        item   What goes in: apple, juice or cupcake.
 *        need   How many fit. Every good deal in the order adds up to exactly this.
 *        usual  The usual price of one, in dollars. The purse starts with enough to pay it for everything.
 *        hang   Beats each pack stays up.
 *        waves  Packs that fly up together, left to right: [how many inside, price, 'sale'].
 *               A sticker can sit on a good deal or a bad one, so only the price of one tells you.
 * moods  The light for each order: day, gold, sunset.
 * stars  Dollars to spare at the end for one, two and three stars. One star beats the level.
 * par    Dollars to spare that earn full marks. The test proves it can be reached.
 */
export const levels = [
  {
    id: 'party-day', name: 'Party Day', bpm: 126, stars: [35, 65, 95], par: 105, moods: ['day', 'gold', 'sunset'],
    orders: [
      { item: 'apple', need: 24, usual: 3, hang: 8, waves: [
        [[6, 6]],
        [[2, 10]],
        [[4, 8], [4, 16]],
        [[3, 12], [6, 12]],
        [[2, 8], [8, 16, 'sale']],
      ] },
      { item: 'juice', need: 30, usual: 4, hang: 8, waves: [
        [[6, 30, 'sale'], [4, 12]],
        [[3, 15], [8, 16]],
        [[6, 18], [10, 50, 'sale'], [3, 9]],
        [[3, 6, 'sale'], [3, 15]],
        [[1, 5], [6, 18], [2, 12]],
      ] },
      { item: 'cupcake', need: 28, usual: 5, hang: 7, waves: [
        [[2, 14, 'sale'], [6, 24]],
        [[2, 6], [10, 60], [4, 12, 'sale']],
        [[1, 6], [5, 20]],
        [[4, 28], [2, 4], [6, 36, 'sale'], [3, 9]],
        [[8, 48, 'sale'], [6, 18], [2, 14]],
      ] },
    ],
  },
];
