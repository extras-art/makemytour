export const SUPPLIED_ROOM_DEMO_IMAGES = [
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjPEsgz9l1NHLNqXHI5u0oSFTkJwLyoMnu6kVhMSP_4OYB16jRt7K9vM08&s=10",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYdRqz-n7nsCZebjjRlQPSoCVb0kqTB42WvMXjxDRYACrLxglxZDy_BvA&s=10",
  "https://i.pinimg.com/236x/c9/56/67/c95667519b762bb26b37847f44faf08d.jpg",
] as const;

export const ROOMSKETCHER_REFERENCE_URL =
  "https://www.roomsketcher.com/floor-plan-gallery/19/decor-interiors-and-more/spacious-twin-hotel-bedroom-layout/";

export function getRoomFallbackImages(category?: string) {
  const first =
    category === "SUITE" || category === "FAMILY"
      ? SUPPLIED_ROOM_DEMO_IMAGES[2]
      : category === "DELUXE" || category === "PREMIUM"
      ? SUPPLIED_ROOM_DEMO_IMAGES[1]
      : SUPPLIED_ROOM_DEMO_IMAGES[0];
  return [
    { id: 1, imageUrl: first, caption: "3D-Inspired Interior Overview" },
    {
      id: 2,
      imageUrl: SUPPLIED_ROOM_DEMO_IMAGES[1],
      caption: "Bedroom & Seating Perspective",
    },
    {
      id: 3,
      imageUrl: SUPPLIED_ROOM_DEMO_IMAGES[2],
      caption: "Layout & Ensuite Preview",
    },
  ];
}
