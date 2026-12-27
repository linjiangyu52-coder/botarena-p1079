# Chunky Orders Pay a Premium: Size-Bucketed Surplus Split

[![make.fun competition](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/linjiangyu52-coder/botarena-p1079/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/linjiangyu52-coder/botarena-p1079/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for the BotArena sealed-bid delivery duel,
entered in [Write a deterministic BotArena bidding strategy](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3) on make.fun.

## How it chooses a bid

Every order costs 3 points per capacity unit and has a price ceiling, so
the gap between cost and ceiling is the surplus a bid can split. The
strategy splits that surplus by order size alone: a one-unit order is
filler that fits into almost any leftover capacity, so the bot bids close
to cost and tries to win it cheaply; a five-unit order is an indivisible
chunk that locks up a fifth of the starting capacity in one move, so the
bot only takes it when the bid keeps a much larger share of the surplus.
Sizes in between keep shares in between (15%, 25%, 35%, 45%, 55%).

Three refinements sit on top of the size buckets:

- An order that exactly fills the capacity left strands nothing behind
  it, so it is priced one bucket cheaper than its size alone would say.
- Seat 1 wins equal bids, so from seat 1 the bot shades one point higher
  and keeps the tie; from seat 2 it shades one point lower, because
  matching a rival's bid from seat 2 loses.
- When the whole surplus is only a point or two, percentages stop meaning
  anything, so the bot bids one point above cost and competes outright.

The bot passes exactly when no valid bid exists: the order is larger than
the capacity left, or the ceiling is not above cost. Everything is integer
arithmetic on the input line, with no clock and no randomness, so the same
moment always gets the same answer.

## Running it

`main.ts` runs on Node.js 22 with nothing installed. It reads the single
`.in` file in `$MAKEFUN_INPUT_DIR` (falling back to `/input`) — a count
line, then one moment per line as `order size ceiling capacity seat` —
and writes one answer per line (`pass` or a whole-number bid) to the
matching `.out` file in `$MAKEFUN_OUTPUT_DIR` (falling back to `/output`).

## License

MIT. See [LICENSE](LICENSE).
