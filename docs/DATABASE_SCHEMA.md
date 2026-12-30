# GeoDrop Database Schema (MongoDB Atlas)

```mermaid
erDiagram
    USER ||--o{ CAPSULE : creates
    USER {
        ObjectId _id
        string name
        string email
        string passwordHash
        date createdAt
    }
    CAPSULE {
        ObjectId _id
        string title
        string secretMessage
        string photoUrl
        string category
        GeoJSON_Point location
        string locationLabel
        date unlockAt
        string recipientEmail
        ObjectId creator
        string creatorName
        array unlockedBy
    }
```

## Geospatial Index
- `capsuleSchema.index({ location: "2dsphere" })`
- Coordinates are stored in GeoJSON order: `[longitude, latitude]`.
- `$geoNear` queries spherical Earth distances in meters with `maxDistance: 50`.
