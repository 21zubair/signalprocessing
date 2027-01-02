## The path

[scheme:conduction]

## Why the skin shows it

While the wave crosses the muscle, a part is excited and a part is still at rest. The border works like a small battery with a direction. A lead is the view from one side. If the wave runs towards the lead, the line goes up. If it runs away, the line goes down. Across it, the line stays flat. In this simulation the twelve leads are calculated from one single moving battery:

[signal:ecg:normal]

Two facts to check in the picture: II = I + III at every moment (Einthoven's law), and R grows from V1 to V5, because the thick left ventricle lies on that side.

## Seven steps

1. **Rate.** 60 to 100 a minute. On paper at 25 mm/s: 300 divided by the number of large squares between two R peaks.
2. **Rhythm.** Is every distance equal? Is there a P before each QRS and a QRS after each P?
3. **Axis.** QRS up in I and in II: normal.
4. **PR interval.** 120 to 200 ms. Longer: the AV node is slow.
5. **QRS.** Under 110 ms. Wider than 120 ms: a branch is blocked, or the beat starts in the ventricle.
6. **ST segment.** Flat. Raised in neighbouring leads with pain in the chest: heart attack until proven otherwise.
7. **QT interval.** Corrected for the rate below about 440 ms in men and 460 ms in women. Bazett: $QT_c = QT/\sqrt{RR}$.

Now choose the other rhythms in the picture above and go through the steps for each.

## How a program does it

A filter keeps 5 to 20 Hz, where the QRS is strongest. Then come slope, square and a moving average, and a threshold that adapts. This is the method of Pan and Tompkins from 1985. The sentence below the picture is calculated in this way.

## At the bedside

- **No P and no pattern in the distances:** atrial fibrillation. It raises the risk of stroke about fivefold, and blood thinners lower it.
- **ST elevation:** the closed artery should be opened within 90 to 120 minutes.
- **Chaotic line and no pulse:** chest compressions and a shock at once. Every minute without help costs 7 to 10 % of the chance to survive.
- **Look at the person first.** A loose cable can look like a stopped heart, and trembling can look like fibrillation.
