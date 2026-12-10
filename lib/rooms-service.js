import { allDefaultRooms } from "@/lib/default-rooms";
import Room from "@/models/Room";

export async function ensureDefaultRooms() {
  const count = await Room.countDocuments({ code: { $in: allDefaultRooms.map((room) => room.code) } });

  if (count >= allDefaultRooms.length) {
    return;
  }

  await Room.bulkWrite(allDefaultRooms.map((room) => ({
    updateOne: {
      filter: { code: room.code },
      update: { $setOnInsert: room },
      upsert: true
    }
  })));
}
