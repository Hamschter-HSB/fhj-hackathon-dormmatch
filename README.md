# DormMatch

*Find your fit.*

Picture this: you find a room that looks perfect, message the landlord, wait two days, or more, and learn it was rented weeks ago. Or the link goes nowhere. Or the price you saw isn't the price you pay.

DormMatch is a student housing app for Austria built around three things: honest listings, the full cost upfront, and a search that takes minutes, not days.

<img width="1241" height="712" alt="Bildschirmfoto 2026-12-17 um 11 15 19" src="https://github.com/user-attachments/assets/8efa992a-b642-4aeb-8368-25d854b33c8a" />

<img width="1239" height="707" alt="Bildschirmfoto 2026-12-17 um 11 15 51" src="https://github.com/user-attachments/assets/9f1a7e07-3a05-417b-8e54-3b8c21b7de61" />

<img width="1247" height="709" alt="Bildschirmfoto 2026-12-17 um 11 16 41" src="https://github.com/user-attachments/assets/e39ce722-776c-4f9d-9f58-6a91b72a7750" />

<img width="1245" height="705" alt="Bildschirmfoto 2026-12-17 um 11 16 12" src="https://github.com/user-attachments/assets/fd78aa49-2f29-4fe3-904d-4c9002c2d375" />

<img width="1232" height="702" alt="Bildschirmfoto 2026-12-17 um 11 17 08" src="https://github.com/user-attachments/assets/b45e5d68-c879-43d2-a28d-c068ece9b669" />


## Idea

Looking for student housing means jumping between several portals, and not everything you find can be trusted. Some listings are fake, some links lead nowhere, and the real cost is often unclear until you've already contacted someone.

We wanted one place where a listing is what it says it is. If a room is taken, it says "not available". If you want to check a place, there is a way to verify it.

## Target group

Students and work-students looking for housing in Austria.
Landlords are the second user. They list rooms and answer students in the app's chat.

## Must have

- [x] - Portals for landlords and tenants.
- [x] - Search option with filters
- [x] Filters are: mixed housing, budget, location. 
- [x] - Distance from a university.(landlord must deliver this data)
- [x] - Reviews from previous tenants
- [x] - Live Chat between student and landlord
- [x] - 'Not availible'status for listings

## Nice to have

These are ideas, not built features (unless we say otherwise below):
- [x] - Calender for seeing availability
- [x] - A way to verify an accommodation
- [x] - Contact the support options (handling dashboard for moderationteam)
- [x] - Profile page to edit all master data
- [x] - Move-in checklist
- [x] - Multiple rooms per listing (if there are 20 rooms that are similar, there should be just one listing for all of them)
- [x] - My dorm & room assignment pages for an overview
- [ ] - Contract explainer
- [ ] - Auto-translation in the chat
- [ ] - Compatibility score between roommates
- [ ] - AI chat box that helps you choose a place
- [ ] - Search option with extra filters: 

Filters: Length of contract, age and gender, number of people, size and building extras.Location preferences: , the city centre, or restaurants.

## Key features

| Feature | What it does | Why it matters |
|---|---|---|
| Filters | Narrow listings by budget, location, size, contract length, and more | Find a fit in a few taps |
| Tenant reviews | Shows what previous tenants said | You hear from people who lived there |
| Landlord chat | Message the landlord inside the app | No lost emails or dead contacts |
| Not available status | Marks taken listings | No time wasted on rooms that are gone |
| Verification | Lets you check an accommodation | Fewer fake listings |

Status options: built, prototype, idea only.

## How to use it on the website

[TODO: add the link]

1. Open the site and set your filters (budget, location, number of people, contract length).
2. Browse the matching listings and read the tenant reviews.
3. Open a listing and check that it is verified and still available.
4. Message the landlord in the chat.


## How to run and test
1. Install nodejs@latest and npm@latest (LTS Download: https://nodejs.org/en/download/)
2. In the '/server/' folder open your terminal/cmd and type 'npm install' and after installation run the dev enviroment by typing 'npm dev run'
3. In the '/client/' folder open a seperate terminal/cmd and type 'npm install' and after installation run the dev enviroment by typing 'npm dev run'
4. Head to your browser and open http://localhost:5173

User credentials can be found in the LOGIN_CREDENTIALS.md.
Complete REST API & Socket.io specification can be found in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

## Team

| Name | Role |
|---|---|
| [Farheen Jadoon](https://github.com/FarheenJadoon) | Developer |
| [Maxi Goldmann](https://github.com/maxigoldy) | Developer |
| Lynn Brandsma | Project Manager |

----
This project was part of hackathon at the FH-Joanneum, Austria in December 2026.
----
