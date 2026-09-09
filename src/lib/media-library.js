import { toMediaUrl } from '../api/client';

// Generated from the reviewed GalleryNoir media manifest.
const mediaLibraryEntries = [
  {
    "index": 1,
    "path": "/media/artworks/portraits/fragmented-gaze.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Fragmented Gaze"
  },
  {
    "index": 2,
    "path": "/media/artworks/portraits/sunlit-witness.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Sunlit Witness"
  },
  {
    "index": 3,
    "path": "/media/studio/installations/portrait-triptych-home-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Portrait Triptych · Home Installation"
  },
  {
    "index": 4,
    "path": "/media/artworks/portraits/braided-future.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Braided Future"
  },
  {
    "index": 5,
    "path": "/media/studio/installations/gallery-visitor-portrait-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Gallery Visitor · Portrait Wall"
  },
  {
    "index": 6,
    "path": "/media/studio/installations/framed-portrait-pair.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Framed Portrait Pair"
  },
  {
    "index": 7,
    "path": "/media/artworks/portraits/in-full-colour.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "In Full Colour"
  },
  {
    "index": 8,
    "path": "/media/studio/installations/gallery-installation-04.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Gallery Installation 04"
  },
  {
    "index": 9,
    "path": "/media/artworks/portraits/i-am-sad-not-really.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "I Am Sad, Not Really"
  },
  {
    "index": 10,
    "path": "/media/artworks/portraits/young-dreamer.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Young Dreamer"
  },
  {
    "index": 11,
    "path": "/media/artworks/portraits/quiet-strength.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Quiet Strength"
  },
  {
    "index": 12,
    "path": "/media/artworks/portraits/love-speaks.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Love Speaks"
  },
  {
    "index": 13,
    "path": "/media/studio/exhibitions/street-gallery-artist-at-work.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Street Gallery · Artist at Work"
  },
  {
    "index": 14,
    "path": "/media/studio/exhibitions/street-gallery-portrait-wall.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Street Gallery · Portrait Wall"
  },
  {
    "index": 15,
    "path": "/media/studio/exhibitions/open-air-studio-display.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Open-Air Studio Display"
  },
  {
    "index": 16,
    "path": "/media/studio/exhibitions/school-memory-artist-portrait.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "School Memory · Artist Portrait"
  },
  {
    "index": 17,
    "path": "/media/studio/exhibitions/artist-at-open-air-studio.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Artist at Open-Air Studio"
  },
  {
    "index": 18,
    "path": "/media/studio/exhibitions/artist-in-the-maboneng-yard.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Artist in the Maboneng Yard"
  },
  {
    "index": 19,
    "path": "/media/studio/installations/open-air-gallery-conversation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Open-Air Gallery Conversation"
  },
  {
    "index": 20,
    "path": "/media/studio/exhibitions/artist-and-collectors.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Artist and Collectors"
  },
  {
    "index": 21,
    "path": "/media/merch/lifestyle/portrait-tote-street-look.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Portrait Tote · Street Look"
  },
  {
    "index": 22,
    "path": "/media/merch/lifestyle/portrait-back-print-sage-tee.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Portrait Back-Print Sage Tee"
  },
  {
    "index": 23,
    "path": "/media/merch/lifestyle/studio-editions-campaign-mirror.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Studio Editions Campaign · Mirror"
  },
  {
    "index": 24,
    "path": "/media/merch/lifestyle/portrait-tote-white-tee-look.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Portrait Tote · White Tee Look"
  },
  {
    "index": 25,
    "path": "/media/merch/lifestyle/portrait-back-print-mint-tee.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Portrait Back-Print Mint Tee"
  },
  {
    "index": 26,
    "path": "/media/merch/lifestyle/portrait-tote-seated-look.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Portrait Tote · Seated Look"
  },
  {
    "index": 27,
    "path": "/media/merch/products/portrait-tee-colour-range.webp",
    "kind": "merch",
    "category": "products",
    "title": "Portrait Tee Colour Range"
  },
  {
    "index": 28,
    "path": "/media/merch/products/portrait-back-print-olive-and-sky-tees.webp",
    "kind": "merch",
    "category": "products",
    "title": "Portrait Back-Print Olive & Sky Tees"
  },
  {
    "index": 29,
    "path": "/media/merch/products/little-heart-sky-tee.webp",
    "kind": "merch",
    "category": "products",
    "title": "Little Heart Sky Tee"
  },
  {
    "index": 30,
    "path": "/media/merch/products/portrait-tee-white-edition.webp",
    "kind": "merch",
    "category": "products",
    "title": "Portrait Tee White Edition"
  },
  {
    "index": 31,
    "path": "/media/merch/lifestyle/hooded-child-black-tee.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Hooded Child Black Tee"
  },
  {
    "index": 32,
    "path": "/media/merch/lifestyle/little-heart-white-tee.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Little Heart White Tee"
  },
  {
    "index": 33,
    "path": "/media/merch/lifestyle/studio-editions-campaign-duo.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Studio Editions Campaign · Duo"
  },
  {
    "index": 34,
    "path": "/media/merch/lifestyle/portrait-white-and-black-tee-pair.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Portrait White & Black Tee Pair"
  },
  {
    "index": 35,
    "path": "/media/merch/lifestyle/studio-editions-campaign-atrium.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Studio Editions Campaign · Atrium"
  },
  {
    "index": 36,
    "path": "/media/merch/lifestyle/little-heart-white-tee-balcony.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Little Heart White Tee · Balcony"
  },
  {
    "index": 37,
    "path": "/media/studio/installations/orange-wall-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Orange Wall Installation"
  },
  {
    "index": 38,
    "path": "/media/studio/artist/artist-between-sessions.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Between Sessions"
  },
  {
    "index": 39,
    "path": "/media/studio/installations/orange-portrait-diptych.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Orange Portrait Diptych"
  },
  {
    "index": 40,
    "path": "/media/studio/exhibitions/collector-with-hooded-portrait.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Collector with Hooded Portrait"
  },
  {
    "index": 41,
    "path": "/media/studio/exhibitions/community-art-gathering.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Community Art Gathering"
  },
  {
    "index": 42,
    "path": "/media/artworks/narratives/wheels-of-becoming.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Wheels of Becoming"
  },
  {
    "index": 43,
    "path": "/media/artworks/places/place-study-01.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 01"
  },
  {
    "index": 44,
    "path": "/media/artworks/places/hhasha-road.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Hhasha Road"
  },
  {
    "index": 45,
    "path": "/media/artworks/narratives/held-together.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Held Together"
  },
  {
    "index": 46,
    "path": "/media/artworks/sketchbook/sketchbook-study-01.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 01"
  },
  {
    "index": 47,
    "path": "/media/artworks/sketchbook/sketchbook-study-02.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 02"
  },
  {
    "index": 48,
    "path": "/media/artworks/sketchbook/sketchbook-study-03.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 03"
  },
  {
    "index": 49,
    "path": "/media/artworks/narratives/heart-in-her-hands.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Heart in Her Hands"
  },
  {
    "index": 50,
    "path": "/media/artworks/portraits/hooded-hope.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Hooded Hope"
  },
  {
    "index": 51,
    "path": "/media/artworks/places/under-the-gathering-tree.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Under the Gathering Tree"
  },
  {
    "index": 52,
    "path": "/media/artworks/places/yellow-canopy.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Yellow Canopy"
  },
  {
    "index": 53,
    "path": "/media/artworks/narratives/shelter-of-hearts.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Shelter of Hearts"
  },
  {
    "index": 54,
    "path": "/media/merch/lifestyle/wearable-portraits-balcony-display.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Wearable Portraits · Balcony Display"
  },
  {
    "index": 55,
    "path": "/media/merch/lifestyle/hooded-child-black-tee-balcony.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Hooded Child Black Tee · Balcony"
  },
  {
    "index": 56,
    "path": "/media/merch/lifestyle/little-heart-white-tee-evening.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Little Heart White Tee · Evening"
  },
  {
    "index": 57,
    "path": "/media/merch/lifestyle/wearable-portrait-duo.webp",
    "kind": "merch",
    "category": "lifestyle",
    "title": "Wearable Portrait Duo"
  },
  {
    "index": 58,
    "path": "/media/studio/installations/home-gallery-visit.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Home Gallery Visit"
  },
  {
    "index": 59,
    "path": "/media/studio/installations/studio-wall-arrangement.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Studio Wall Arrangement"
  },
  {
    "index": 60,
    "path": "/media/studio/installations/horizontal-studio-hang.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Horizontal Studio Hang"
  },
  {
    "index": 61,
    "path": "/media/artworks/narratives/journey-together.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Journey Together"
  },
  {
    "index": 62,
    "path": "/media/studio/installations/girlhood-diptych-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Girlhood Diptych Installation"
  },
  {
    "index": 63,
    "path": "/media/studio/exhibitions/collector-portrait-night.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Collector Portrait · Night"
  },
  {
    "index": 64,
    "path": "/media/artworks/narratives/standing-her-ground.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Standing Her Ground"
  },
  {
    "index": 65,
    "path": "/media/artworks/portraits/braided-crown.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Braided Crown"
  },
  {
    "index": 66,
    "path": "/media/studio/installations/stairwell-portrait-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Stairwell Portrait Installation"
  },
  {
    "index": 67,
    "path": "/media/artworks/portraits/hooded-child.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Hooded Child"
  },
  {
    "index": 68,
    "path": "/media/studio/installations/hooded-child-home-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Hooded Child · Home Installation"
  },
  {
    "index": 69,
    "path": "/media/artworks/narratives/boy-with-a-tyre.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Boy with a Tyre"
  },
  {
    "index": 70,
    "path": "/media/studio/installations/portrait-triptych-monochrome-view.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Portrait Triptych · Monochrome View"
  },
  {
    "index": 71,
    "path": "/media/studio/exhibitions/collector-with-portrait.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Collector with Portrait"
  },
  {
    "index": 72,
    "path": "/media/studio/installations/living-room-portrait-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Living Room Portrait Installation"
  },
  {
    "index": 73,
    "path": "/media/artworks/places/village-tree.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Village Tree"
  },
  {
    "index": 74,
    "path": "/media/studio/installations/orange-portrait-studio-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Orange Portrait · Studio Wall"
  },
  {
    "index": 75,
    "path": "/media/studio/installations/open-air-gallery-courtyard.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Open-Air Gallery Courtyard"
  },
  {
    "index": 76,
    "path": "/media/artworks/sketchbook/schoolyard-memories.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Schoolyard Memories"
  },
  {
    "index": 77,
    "path": "/media/artworks/sketchbook/sketchbook-study-05.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 05"
  },
  {
    "index": 78,
    "path": "/media/merch/process/portrait-back-print-production.webp",
    "kind": "merch",
    "category": "process",
    "title": "Portrait Back-Print Production"
  },
  {
    "index": 79,
    "path": "/media/artworks/portraits/butterfly-of-hope.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Butterfly of Hope"
  },
  {
    "index": 80,
    "path": "/media/artworks/portraits/portrait-study-13.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 13"
  },
  {
    "index": 81,
    "path": "/media/artworks/portraits/portrait-study-14.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 14"
  },
  {
    "index": 82,
    "path": "/media/studio/installations/framed-young-heart.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Framed Young Heart"
  },
  {
    "index": 83,
    "path": "/media/artworks/sketchbook/sketchbook-study-06.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 06"
  },
  {
    "index": 84,
    "path": "/media/artworks/sketchbook/sketchbook-study-07.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 07"
  },
  {
    "index": 85,
    "path": "/media/artworks/portraits/sunlit-childhood.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Sunlit Childhood"
  },
  {
    "index": 86,
    "path": "/media/artworks/places/circle-of-voices.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Circle of Voices"
  },
  {
    "index": 87,
    "path": "/media/artworks/places/place-study-07.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 07"
  },
  {
    "index": 88,
    "path": "/media/artworks/places/road-into-yellow.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Road into Yellow"
  },
  {
    "index": 89,
    "path": "/media/artworks/places/place-study-09.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 09"
  },
  {
    "index": 90,
    "path": "/media/artworks/places/place-study-10.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 10"
  },
  {
    "index": 91,
    "path": "/media/artworks/places/place-study-11.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 11"
  },
  {
    "index": 92,
    "path": "/media/artworks/places/place-study-12.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 12"
  },
  {
    "index": 93,
    "path": "/media/artworks/places/place-study-13.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 13"
  },
  {
    "index": 94,
    "path": "/media/artworks/places/place-study-14.webp",
    "kind": "artworks",
    "category": "places",
    "title": "Place Study 14"
  },
  {
    "index": 95,
    "path": "/media/artworks/portraits/young-voice.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Young Voice"
  },
  {
    "index": 96,
    "path": "/media/artworks/narratives/heart-held-close.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Heart Held Close"
  },
  {
    "index": 97,
    "path": "/media/artworks/narratives/narrative-study-09.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 09"
  },
  {
    "index": 98,
    "path": "/media/studio/editorial/gallery-noir-editorial-spread-01.webp",
    "kind": "studio",
    "category": "editorial",
    "title": "Gallery Noir Editorial Spread 01"
  },
  {
    "index": 99,
    "path": "/media/studio/editorial/gallery-noir-editorial-spread-02.webp",
    "kind": "studio",
    "category": "editorial",
    "title": "Gallery Noir Editorial Spread 02"
  },
  {
    "index": 100,
    "path": "/media/studio/editorial/gallery-noir-editorial-spread-03.webp",
    "kind": "studio",
    "category": "editorial",
    "title": "Gallery Noir Editorial Spread 03"
  },
  {
    "index": 101,
    "path": "/media/studio/exhibitions/community-exhibition-day.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Community Exhibition Day"
  },
  {
    "index": 102,
    "path": "/media/studio/exhibitions/community-exhibition-group.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Community Exhibition Group"
  },
  {
    "index": 103,
    "path": "/media/studio/exhibitions/artist-with-community-canvas.webp",
    "kind": "studio",
    "category": "exhibitions",
    "title": "Artist with Community Canvas"
  },
  {
    "index": 104,
    "path": "/media/artworks/narratives/across-the-same-road.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Across the Same Road"
  },
  {
    "index": 105,
    "path": "/media/artworks/portraits/portrait-study-17.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 17"
  },
  {
    "index": 106,
    "path": "/media/artworks/portraits/portrait-study-18.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 18"
  },
  {
    "index": 107,
    "path": "/media/artworks/portraits/portrait-study-19.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 19"
  },
  {
    "index": 108,
    "path": "/media/artworks/portraits/portrait-study-20.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 20"
  },
  {
    "index": 109,
    "path": "/media/artworks/narratives/narrative-study-11.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 11"
  },
  {
    "index": 110,
    "path": "/media/studio/installations/new-works-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "New Works Wall"
  },
  {
    "index": 111,
    "path": "/media/artworks/narratives/narrative-study-12.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 12"
  },
  {
    "index": 112,
    "path": "/media/studio/installations/collector-dining-room-mockup.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Collector Dining Room Mockup"
  },
  {
    "index": 113,
    "path": "/media/artworks/narratives/room-for-wonder.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Room for Wonder"
  },
  {
    "index": 114,
    "path": "/media/artworks/portraits/portrait-study-21.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 21"
  },
  {
    "index": 115,
    "path": "/media/studio/installations/teal-wall-portrait-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Teal Wall Portrait Installation"
  },
  {
    "index": 116,
    "path": "/media/artworks/portraits/portrait-study-22.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 22"
  },
  {
    "index": 117,
    "path": "/media/studio/installations/studio-studies-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Studio Studies Wall"
  },
  {
    "index": 118,
    "path": "/media/artworks/narratives/narrative-study-14.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 14"
  },
  {
    "index": 119,
    "path": "/media/artworks/narratives/resting-light.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Resting Light"
  },
  {
    "index": 120,
    "path": "/media/artworks/portraits/portrait-study-23.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 23"
  },
  {
    "index": 121,
    "path": "/media/artworks/portraits/portrait-study-24.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 24"
  },
  {
    "index": 122,
    "path": "/media/artworks/portraits/portrait-study-25.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 25"
  },
  {
    "index": 123,
    "path": "/media/studio/installations/collector-interior-dining-room.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Collector Interior · Dining Room"
  },
  {
    "index": 124,
    "path": "/media/studio/artist/artist-viewing-young-witness.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Viewing Young Witness"
  },
  {
    "index": 125,
    "path": "/media/studio/process/framing-the-yellow-series.webp",
    "kind": "studio",
    "category": "process",
    "title": "Framing the Yellow Series"
  },
  {
    "index": 126,
    "path": "/media/studio/installations/commissioned-portrait-framed.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Commissioned Portrait · Framed"
  },
  {
    "index": 127,
    "path": "/media/artworks/sketchbook/sketchbook-study-08.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 08"
  },
  {
    "index": 128,
    "path": "/media/artworks/narratives/narrative-study-16.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 16"
  },
  {
    "index": 129,
    "path": "/media/artworks/narratives/narrative-study-17.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 17"
  },
  {
    "index": 130,
    "path": "/media/artworks/narratives/narrative-study-18.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 18"
  },
  {
    "index": 131,
    "path": "/media/artworks/portraits/portrait-study-26.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 26"
  },
  {
    "index": 132,
    "path": "/media/artworks/portraits/portrait-study-27.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 27"
  },
  {
    "index": 133,
    "path": "/media/studio/artist/artist-with-orange-series.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist with Orange Series"
  },
  {
    "index": 134,
    "path": "/media/artworks/narratives/two-boys-one-court.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Two Boys, One Court"
  },
  {
    "index": 135,
    "path": "/media/studio/editorial/editorial-feature-04.webp",
    "kind": "studio",
    "category": "editorial",
    "title": "Editorial Feature 04"
  },
  {
    "index": 136,
    "path": "/media/artworks/portraits/portrait-study-28.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 28"
  },
  {
    "index": 137,
    "path": "/media/studio/installations/butterfly-of-hope-room-mockup.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Butterfly of Hope · Room Mockup"
  },
  {
    "index": 138,
    "path": "/media/studio/installations/public-gallery-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Public Gallery Installation"
  },
  {
    "index": 139,
    "path": "/media/studio/installations/young-witness-room-mockup.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Young Witness · Room Mockup"
  },
  {
    "index": 140,
    "path": "/media/studio/installations/teal-wall-portrait-installation-02.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Teal Wall Portrait Installation 02"
  },
  {
    "index": 141,
    "path": "/media/artworks/narratives/narrative-study-20.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 20"
  },
  {
    "index": 142,
    "path": "/media/artworks/portraits/portrait-study-29.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 29"
  },
  {
    "index": 143,
    "path": "/media/studio/installations/monochrome-gallery-corridor.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Monochrome Gallery Corridor"
  },
  {
    "index": 144,
    "path": "/media/studio/artist/artist-with-fathers-before-us.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist with Fathers Before Us"
  },
  {
    "index": 145,
    "path": "/media/studio/artist/artist-at-home-studio.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist at Home Studio"
  },
  {
    "index": 146,
    "path": "/media/artworks/portraits/fathers-before-us.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Fathers Before Us"
  },
  {
    "index": 147,
    "path": "/media/studio/artist/artist-with-the-orange-series.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist with the Orange Series"
  },
  {
    "index": 148,
    "path": "/media/artworks/narratives/narrative-study-21.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 21"
  },
  {
    "index": 149,
    "path": "/media/studio/installations/orange-series-floor-display.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Orange Series · Floor Display"
  },
  {
    "index": 150,
    "path": "/media/studio/installations/orange-series-detail-display.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Orange Series · Detail Display"
  },
  {
    "index": 151,
    "path": "/media/studio/installations/hope-portrait-room-mockup.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Hope Portrait · Room Mockup"
  },
  {
    "index": 152,
    "path": "/media/studio/installations/butterfly-of-hope-room-mockup-02.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Butterfly of Hope · Room Mockup 02"
  },
  {
    "index": 153,
    "path": "/media/artworks/narratives/narrative-study-22.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 22"
  },
  {
    "index": 154,
    "path": "/media/artworks/narratives/narrative-study-23.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 23"
  },
  {
    "index": 155,
    "path": "/media/artworks/narratives/narrative-study-24.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 24"
  },
  {
    "index": 156,
    "path": "/media/artworks/narratives/narrative-study-25.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 25"
  },
  {
    "index": 157,
    "path": "/media/artworks/portraits/portrait-study-31.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 31"
  },
  {
    "index": 158,
    "path": "/media/artworks/portraits/portrait-study-32.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 32"
  },
  {
    "index": 159,
    "path": "/media/artworks/narratives/narrative-study-26.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 26"
  },
  {
    "index": 160,
    "path": "/media/artworks/narratives/narrative-study-27.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 27"
  },
  {
    "index": 161,
    "path": "/media/artworks/narratives/narrative-study-28.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 28"
  },
  {
    "index": 162,
    "path": "/media/artworks/narratives/brothers-in-motion.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Brothers in Motion"
  },
  {
    "index": 163,
    "path": "/media/artworks/portraits/portrait-study-33.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 33"
  },
  {
    "index": 164,
    "path": "/media/studio/artist/artist-in-johannesburg.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist in Johannesburg"
  },
  {
    "index": 165,
    "path": "/media/artworks/narratives/narrative-study-30.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 30"
  },
  {
    "index": 166,
    "path": "/media/artworks/narratives/narrative-study-31.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 31"
  },
  {
    "index": 167,
    "path": "/media/studio/installations/hero-portrait-studio-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Hero Portrait · Studio Wall"
  },
  {
    "index": 168,
    "path": "/media/artworks/portraits/portrait-study-34.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 34"
  },
  {
    "index": 169,
    "path": "/media/artworks/portraits/portrait-study-35.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 35"
  },
  {
    "index": 170,
    "path": "/media/studio/installations/hero-portrait-home-installation.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Hero Portrait · Home Installation"
  },
  {
    "index": 171,
    "path": "/media/artworks/portraits/portrait-study-36.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 36"
  },
  {
    "index": 172,
    "path": "/media/artworks/portraits/portrait-study-37.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 37"
  },
  {
    "index": 173,
    "path": "/media/artworks/portraits/portrait-study-38.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 38"
  },
  {
    "index": 174,
    "path": "/media/artworks/narratives/narrative-study-32.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 32"
  },
  {
    "index": 175,
    "path": "/media/artworks/narratives/narrative-study-33.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 33"
  },
  {
    "index": 176,
    "path": "/media/artworks/narratives/narrative-study-34.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 34"
  },
  {
    "index": 177,
    "path": "/media/artworks/portraits/portrait-study-39.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 39"
  },
  {
    "index": 178,
    "path": "/media/artworks/portraits/portrait-study-40.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 40"
  },
  {
    "index": 179,
    "path": "/media/artworks/portraits/portrait-study-41.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 41"
  },
  {
    "index": 180,
    "path": "/media/artworks/narratives/narrative-study-35.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Narrative Study 35"
  },
  {
    "index": 181,
    "path": "/media/studio/artist/artist-above-pongola-standing.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Above Pongola · Standing"
  },
  {
    "index": 182,
    "path": "/media/studio/artist/artist-above-pongola-landscape.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Above Pongola · Landscape"
  },
  {
    "index": 183,
    "path": "/media/studio/artist/artist-above-pongola-seated.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Above Pongola · Seated"
  },
  {
    "index": 184,
    "path": "/media/studio/artist/artist-above-pongola-framed-work.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Above Pongola · Framed Work"
  },
  {
    "index": 185,
    "path": "/media/studio/artist/artist-above-pongola-portrait.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Above Pongola · Portrait"
  },
  {
    "index": 186,
    "path": "/media/studio/artist/artist-above-pongola-wide-view.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Above Pongola · Wide View"
  },
  {
    "index": 187,
    "path": "/media/studio/artist/artist-above-pongola-holding-work.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist Above Pongola · Holding Work"
  },
  {
    "index": 188,
    "path": "/media/studio/artist/framed-work-above-pongola.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Framed Work Above Pongola"
  },
  {
    "index": 189,
    "path": "/media/artworks/sketchbook/sketchbook-study-09.webp",
    "kind": "artworks",
    "category": "sketchbook",
    "title": "Sketchbook Study 09"
  },
  {
    "index": 190,
    "path": "/media/artworks/portraits/portrait-study-42.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 42"
  },
  {
    "index": 191,
    "path": "/media/studio/installations/gallery-installation-36.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Gallery Installation 36"
  },
  {
    "index": 192,
    "path": "/media/artworks/portraits/portrait-study-43.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 43"
  },
  {
    "index": 193,
    "path": "/media/studio/artist/artist-at-work-portrait-series.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist at Work · Portrait Series"
  },
  {
    "index": 194,
    "path": "/media/studio/artist/artist-at-work-canvas-detail.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist at Work · Canvas Detail"
  },
  {
    "index": 195,
    "path": "/media/studio/artist/artist-and-new-work.webp",
    "kind": "studio",
    "category": "artist",
    "title": "Artist and New Work"
  },
  {
    "index": 196,
    "path": "/media/artworks/portraits/portrait-study-44.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 44"
  },
  {
    "index": 197,
    "path": "/media/studio/installations/blue-portrait-studies-studio-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Blue Portrait Studies · Studio Wall"
  },
  {
    "index": 198,
    "path": "/media/artworks/portraits/portrait-study-45.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 45"
  },
  {
    "index": 199,
    "path": "/media/studio/process/documenting-new-work.webp",
    "kind": "studio",
    "category": "process",
    "title": "Documenting New Work"
  },
  {
    "index": 200,
    "path": "/media/studio/installations/new-works-studio-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "New Works · Studio Wall"
  },
  {
    "index": 201,
    "path": "/media/artworks/portraits/portrait-study-46.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 46"
  },
  {
    "index": 202,
    "path": "/media/artworks/portraits/portrait-study-47.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 47"
  },
  {
    "index": 203,
    "path": "/media/artworks/narratives/love-and-knowledge.webp",
    "kind": "artworks",
    "category": "narratives",
    "title": "Love and Knowledge"
  },
  {
    "index": 204,
    "path": "/media/studio/installations/new-work-review.webp",
    "kind": "studio",
    "category": "installations",
    "title": "New Work Review"
  },
  {
    "index": 205,
    "path": "/media/studio/installations/portrait-studies-studio-wall.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Portrait Studies · Studio Wall"
  },
  {
    "index": 206,
    "path": "/media/studio/process/mark-making-process-01.webp",
    "kind": "studio",
    "category": "process",
    "title": "Mark-Making Process 01"
  },
  {
    "index": 207,
    "path": "/media/studio/process/mark-making-process-02.webp",
    "kind": "studio",
    "category": "process",
    "title": "Mark-Making Process 02"
  },
  {
    "index": 208,
    "path": "/media/artworks/portraits/portrait-study-48.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 48"
  },
  {
    "index": 209,
    "path": "/media/artworks/portraits/portrait-study-49.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 49"
  },
  {
    "index": 210,
    "path": "/media/artworks/portraits/portrait-study-50.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 50"
  },
  {
    "index": 211,
    "path": "/media/artworks/portraits/portrait-study-51.webp",
    "kind": "artworks",
    "category": "portraits",
    "title": "Portrait Study 51"
  },
  {
    "index": 212,
    "path": "/media/studio/installations/framed-portrait-collection.webp",
    "kind": "studio",
    "category": "installations",
    "title": "Framed Portrait Collection"
  },
  {
    "index": 213,
    "path": "/media/artworks/gestural/charcoal-figure-study.webp",
    "kind": "artworks",
    "category": "gestural",
    "title": "Charcoal Figure Study"
  }
];

export const mediaLibrary = mediaLibraryEntries.map((item) => ({
  ...item,
  path: toMediaUrl(item.path),
}));

export const artworkMedia = mediaLibrary.filter((item) => item.kind === 'artworks');
export const merchMedia = mediaLibrary.filter((item) => item.kind === 'merch');
export const studioMedia = mediaLibrary.filter((item) => item.kind === 'studio');
