import GtfsRealtimeBindings from "gtfs-realtime-bindings";

const FEED_URL =
  "https://tarc.rideralerts.com/InfoPoint/GTFS-realtime.ashx?Type=VehiclePosition";

export default async function handler(req, res) {
  try {
    const response = await fetch(FEED_URL, {
      headers: {
        "User-Agent": "TARC Trainz"
      }
    });

    if (!response.ok) {
      throw new Error(`TARC feed returned ${response.status}`);
    }

    const buffer = await response.arrayBuffer();

    const feed =
      GtfsRealtimeBindings.transit_realtime.FeedMessage.decode(
        new Uint8Array(buffer)
      );

    const vehicles = feed.entity
      .filter(entity => entity.vehicle?.position)
      .map(entity => {
        const vehicle = entity.vehicle;

        return {
          id:
            vehicle.vehicle?.id ||
            vehicle.vehicle?.label ||
            entity.id,

          label: vehicle.vehicle?.label || null,
          routeId: vehicle.trip?.routeId || null,
          tripId: vehicle.trip?.tripId || null,

          latitude: vehicle.position.latitude,
          longitude: vehicle.position.longitude,

          bearing: vehicle.position.bearing ?? null,
          speed: vehicle.position.speed ?? null,

          timestamp: Number(vehicle.timestamp || 0)
        };
      });

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=10, stale-while-revalidate=30"
    );

    res.setHeader(
      "Access-Control-Allow-Origin",
      "*"
    );

    return res.status(200).json({
      updated: new Date().toISOString(),
      count: vehicles.length,
      vehicles
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Unable to retrieve live TARC vehicles.",
      details: String(err)
    });
  }
}
