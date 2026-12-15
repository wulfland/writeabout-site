# About, author box and Publications: sources per claim

Abbreviations (all read-only):

- **LI** = `~/source/Horizon/Publish/Drafts/2026-11-09_linkedin_profile-eficode.md`
- **AC** = `~/source/Horizon/Publish/AuthorCentral_Profile_Bio.md`
- **PL** = `~/source/Horizon/Doctorate/Publication_List.md`
- **BK** = `~/source/Horizon/Doctorate/research/publications/Books.md`
- **MG** = `~/source/Horizon/Doctorate/research/publications/Magazines.md`
- **MP** = `~/source/Horizon/Publish/Marketing_Plan.md`
- **OLD-About** = `migration/reference/pages.jsonl` line 1 (old /about/, field `text`)
- **OLD-Pub** = `migration/reference/pages.jsonl` line 3 (old /publications/, fields `text` and `links`)

## About (`migration/copy/about.md`)

| # | Claim | Source |
|---|---|---|
| A1 | Head of GitHub Practice DACH at Eficode (exact title) | LI:87 (experience entry); also LI:29, LI:35 |
| A2 | Since November 2026 leads Eficode's GitHub practice in Germany, Austria and Switzerland | LI:49, LI:88; Austria kept by Michael's decision LI:104 |
| A3 | Focus: AI in production across the whole software lifecycle | LI:92 |
| A4 | Created the Three-Layer Transformation Model, aligning Flow, Enablement and Leadership | AC:17; LI:53 |
| A5 | *The Horizon Problem* is a business novel that introduces the model | PL:7; AC:17 |
| A6 | Came out September 2026 in English, German and Spanish | PL:7 (22 Sep 2026); BK:10; LI:53; MP:67 |
| A7 | English audiobook followed in December | MP:68-69 (submitted 9 Dec 2026), MP:570-573 and MP:584 (store links live, site updated 14 Dec 2026) |
| A8 | Came to software from economics | OLD-About ("With a background in economics before moving into software engineering") |
| A9 | Started as a software engineer | AC:13; OLD-About |
| A10 | Worked with .NET, Git, Azure and DevOps | OLD-About ("built deep expertise in .NET, Git, GitHub, Azure, DevOps") |
| A11 | Moved through architecture and DevOps leadership into senior management | AC:13 |
| A12 | Co-founded Xpirit Germany in 2021 and led it | LI:51; BK:13 (Packt 2022 bio "founder and CEO of Xpirit Germany") |
| A13 | Then led Xebia Germany as Managing Director until October 2026 (past tense) | LI:51, LI:72 ("Geschäftsführer bis Oktober 2026"); BK:13 ("managing director of Xebia Germany"); LI:110 (end date Oct 2026) |
| A14 | From three founders to a team with nine Microsoft MVPs and GitHub Partner of the Year awards 2024 and 2025 | LI:51 |
| A15 | Microsoft MVP since 2015 | OLD-About ("Microsoft MVP for DevOps (since 2015)"); LI:55 |
| A16 | Microsoft Regional Director (present) | LI:29, LI:55 (Nov 2026); OLD-About |
| A17 | Speaks at international conferences and leadership events in English, German and Spanish | AC:17 |
| A18 | Has organised the GitHub Meetup Stuttgart, co-organised the Azure Meetup Stuttgart and Azure Málaga | PL:100 |
| A19 | Five books | AC:17; BK:6-10; LI:55 |
| A20 | The Horizon Problem (2026) | BK:10; PL:7 |
| A21 | GitHub Actions in Action (Manning, 2024, with Rob Bos and Marcel de Vries) | BK:9 (print Oct to Dec 2024, copyright 2025); PL:8 |
| A22 | GitHub Actions Cookbook (Packt, 2024) | BK:8; PL:9 |
| A23 | Accelerate DevOps with GitHub (Packt, 2022) | BK:7; PL:10 |
| A24 | Git für Dummies (Wiley-VCH, 2021) | BK:6; PL:11; OLD-Pub |
| A25 | writeabout.net since 2011, German until 2014, English since | PL:51 |
| A26 | Topics: Git and branching workflows, Azure DevOps, feature flags | PL:51 |
| A27 | Topics: GitHub, .NET, Azure | OLD-About (expertise list); brief for A4 (blog scope) |
| A28 | Since 2026 also AI in software delivery, operating models and the Three-Layer model | PL:51 (Three-Layer posts 2026, "AI Won't Save Your Company", "Stop Counting Keystrokes"); OLD-About ("operating model design ... creating value with AI") |
| A29 | Speaking inquiries via thehorizonproblem.com/speaking | LI:57 ("the speaking page on thehorizonproblem.com has the booking link") |
| A30 | Newsletter threelayermodel.substack.com; book page thehorizonproblem.com/book; GitHub github.com/wulfland | PL:52 (Substack); MP:45 and LI:112 (book page); GitHub: given in the A4 brief, not in a source file (G1 Q4) |

Photo: `public/images/michael-kaufmann.jpg` (1023×1024, 161 KB) and `public/images/michael-kaufmann-512.jpg` (511×512, 34 KB),
both made with `sips` from `~/source/Horizon/Publish/Me_1024x1024.jpg`. The original is 4266×4270 px and 2.5 MB despite
its name, so the 1024 px copy is downscaled.

## Author box (`migration/copy/author-box.md`)

| # | Claim | Source |
|---|---|---|
| B1 | Head of GitHub Practice DACH at Eficode | LI:87 |
| B2 | Microsoft MVP and Regional Director | LI:29, LI:55 |
| B3 | Author of five books on GitHub, DevOps and transformation | LI:55; AC:17; BK:6-10 |
| B4 | The Horizon Problem is his latest book, a business novel | BK:10 (latest date); AC:17 |
| B5 | About why transformations fail | AC:17 (subtitle "Why Transformations Fail"); PL:7 |
| B6 | Available in English, German and Spanish; link thehorizonproblem.com/book | BK:10; PL:7; MP:45 |

## Publications (`src/data/publications.yaml`, `migration/copy/publications.md`)

Every entry in the YAML carries a `source` field with file and line (PL, BK, MG, AC, MP, OLD). Additional notes:

- Book editions and ISBNs: PL:7-11, BK:6-10. German and Spanish titles of The Horizon Problem: AC:25, AC:33; PL:7.
  Audiobook ISBN 978-3-9526655-6-5: MP:69. Spotify and ElevenReader links: MP:572-573.
- Git für Dummies Amazon link and the formats "Taschenbuch & Kindle": OLD-Pub.
- Old dotnetpro links (OLD-Pub `links`) are assigned to the articles by list order on the old page; the old page text
  lists the articles in the same order as the links. MG:23: dotnetpro.de URLs now redirect (410).
- Old 2021 list (OLD-Pub), nine items, all merged: Git für Dummies; Eine Kultur der Sicherheit; Unter der Haube;
  DevOps ist der Weg; Fun with Flags; Trickbetrüger 3; Trickbetrüger 2; Das Reifegradmodell; Trickbetrüger.
- Interview "GitHub wird einmal DIE Development-Cloud sein": MG:13 (not in PL §3).
- Video course: PL:99.
