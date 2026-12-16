shader_type canvas_item;

uniform float paper_grain_strength : hint_range(0.0, 0.25) = 0.055;
uniform float edge_bleed_strength : hint_range(0.0, 0.5) = 0.14;
uniform float desaturate_amount : hint_range(0.0, 1.0) = 0.0;

float hash12(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float paper_noise(vec2 uv) {
	vec2 i = floor(uv);
	vec2 f = fract(uv);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash12(i);
	float b = hash12(i + vec2(1.0, 0.0));
	float c = hash12(i + vec2(0.0, 1.0));
	float d = hash12(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void fragment() {
	// Fragment COLOR already includes the cutout texture and its ink wash.
	vec4 tex = COLOR;
	if (tex.a <= 0.001) {
		discard;
	}

	// Subtle cold-press watercolor paper tooth
	float grain = paper_noise(UV * 180.0) * 0.6 + paper_noise(UV * 420.0) * 0.4;
	float grain_mod = 1.0 + (grain - 0.5) * paper_grain_strength;

	// Subtle pigment pooling near alpha boundaries
	vec2 px = TEXTURE_PIXEL_SIZE * 2.0;
	float a_avg = 0.25 * (
		texture(TEXTURE, UV + vec2(px.x, 0.0)).a +
		texture(TEXTURE, UV - vec2(px.x, 0.0)).a +
		texture(TEXTURE, UV + vec2(0.0, px.y)).a +
		texture(TEXTURE, UV - vec2(0.0, px.y)).a
	);
	float edge_pool = clamp((tex.a - a_avg) * 1.8, 0.0, 1.0) * edge_bleed_strength;

	vec3 col = tex.rgb * grain_mod * (1.0 - edge_pool);

	// Future monochrome-to-color Cozy Grove progression hook
	if (desaturate_amount > 0.0) {
		float luma = dot(col, vec3(0.299, 0.587, 0.114));
		vec3 sepia = vec3(luma * 1.03, luma * 0.99, luma * 0.93);
		col = mix(col, sepia, desaturate_amount);
	}

	COLOR = vec4(clamp(col, 0.0, 1.0), tex.a);
}
