# CG 2024/2025

## Group T10G06

## TP 5 Notes

### Exercise 1: Water Shader
- Created new water.vert and water.frag shaders based on texture2 shaders
- Added wave animation effect in the vertex shader using sine functions
- Implemented water color and distortion effects in the fragment shader
- Added the new shader to the interface for easy selection
- The water effect works best with the Plane object

The water shader creates a realistic water surface by:
1. Applying a wave animation to the vertices
2. Adding a blue tint to the texture
3. Creating moving texture coordinates for a flowing effect
4. Using the second texture as a distortion/highlight map

### Exercise 2: Water Height Map
- Modified the water.vert shader to use waterMap.jpg as a height map
- The red component of the texture is used to determine the height of each vertex
- Combined the height map with sine wave animations for a more dynamic effect

### Exercise 3: Animated Texture Coordinates
- Added animation to texture coordinates in both vertex and fragment shaders
- Created a varying parameter to pass animated coordinates from vertex to fragment shader
- Implemented time-based blending between different coordinate animations
- The result is a dynamic water surface with flowing textures that change over time

### Exercise 4: Directional Wave Flow
- Modified the vertex shader to create waves that propagate from (0,0) to (1,1)
- Used distance from origin and directional factors to control wave movement
- Updated the fragment shader to make texture flow follow the same directional pattern
- Created a cohesive water effect where both geometry and texture move in the same direction

The effect can be adjusted using the scale factor slider in the interface.



![Screenshot 1](screenshots/cg-t10g06-tp5-1.png)
![Screenshot 2](screenshots/cg-t10g06-tp5-2.png)

