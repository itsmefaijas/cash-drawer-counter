# Cash Drawer Counter

Close the till in a minute. Count each note and coin, take off the opening float, compare with the cash sales your POS expects, and print a close-of-day sheet.

**Live demo:** https://itsmefaijas.github.io/cash-drawer-counter/

- RO, the Omani rial (50 rials down to 5 baisa), AED, SAR and QAR denominations
- Running total and number of pieces
- Over / short against expected cash sales
- **Cash paid out** (petty cash, refunds) is taken off what the drawer should hold
- **Keep or bank**: splits the counted notes and coins into tomorrow's float (small change first) and the bank deposit, with a list of each
- **History of closes** on this device, with over / short for each day and a CSV download
- Suggests which notes and coins to keep for tomorrow's float
- Remembers the counts on this device until you clear them; print-friendly

Money is counted in whole baisa or fils, so there are no rounding errors.

## Tests

```bash
node --test
```

## License

MIT © Faijas · AutoTechServe
