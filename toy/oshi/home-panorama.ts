// One physical shoreline for the apartment, balcony, photographs and reflections.
// Angle zero looks straight across the river. The bridge ends just inside this arc.
export const surface = -5.6;
export const bankX = 34;
export const bankRadius = 105;

export const bankProjection = `
 const float riverY = ${surface};
 const float radius = ${bankRadius.toFixed(1)};
 const vec2 centre = vec2(${bankX.toFixed(1)}, 0.);

 // Intersect a sightline from inside the river bend with the far bank. The
 // same ray reflected through the river has the same azimuth and |height|.
 vec2 bankPoint(vec3 p){
   vec2 origin = cameraPosition.xz - centre;
   vec3 ray = p - cameraPosition;
   float r = max(.0001, length(ray.xz));
   vec2 dir = ray.xz / r;
   float t = dot(origin,dir);
   float distanceToBank = sqrt(t*t + radius*radius - dot(origin,origin)) - t;
   vec2 bank = origin + dir*distanceToBank;
   return vec2(atan(bank.x,-bank.y),abs(cameraPosition.y - riverY + ray.y*distanceToBank/r));
 }

 // Keep the original scale straight ahead and compress peripheral streets.
 // dU/dAngle is strictly positive, so each landmark appears exactly once.
 vec2 bankUV(vec2 point){
   float angle = point.x;
   float turn = abs(angle);
   float k = clamp((turn - .525)/.25,0.,1.);
   float bend = max(0.,turn - .775) + .25*k*k*k*(1. - .5*k);
   float u = .5 + .456*angle - .248*sign(angle)*bend;
   float v = .034 + point.y / mix(80.,93.,smoothstep(.59,1.17,turn));
   // Preserve every building in the lower 62%, then ease the clouds toward
   // the zenith without sampling a stretched strip from the top pixel row.
   float h = max(0.,v - .62);
   return vec2(u,min(.62,v) + .378*h*inversesqrt(.378*.378 + h*h));
 }
`;
