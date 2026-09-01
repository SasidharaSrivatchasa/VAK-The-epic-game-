using UnrealBuildTool;

public class VAK : ModuleRules
{
	public VAK(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
	
		PublicDependencyModuleNames.AddRange(new string[] { 
			// === Core Engine ===
			"Core", 
			"CoreUObject", 
			"Engine", 
			"InputCore",

			// === Enhanced Input (UE5 Standard) ===
			"EnhancedInput",

			// === Networking & Serialization (FastAPI WebSocket Bridge) ===
			"WebSockets",
			"Json",
			"JsonUtilities",
			"HTTP",

			// === Mass Framework ECS (Crowd AI & Living World) ===
			"MassEntity",
			"MassCommon",
			"MassMovement",
			"MassAIBehavior",
			"MassCrowd",
			"MassSpawner",
			"MassRepresentation",
			"MassSignals",

			// === Motion Matching & Animation (Fluid Locomotion) ===
			"MotionMatching",
			"PoseSearch",
			"ControlRig",
			"FullBodyIK",
			"AnimGraphRuntime",

			// === Niagara VFX (Flame Slashes, Sound Waves, Sky Beams) ===
			"Niagara",
			"NiagaraCore",

			// === Procedural Content Generation (Landscape & Foliage) ===
			"PCG",

			// === Chaos Physics (Destruction & Collision) ===
			"PhysicsCore",
			"Chaos",
			"ChaosVehicles",

			// === Water System (River & Lake Bodies) ===
			"Water",

			// === Landscape & Foliage ===
			"Landscape",
			"Foliage",

			// === UI Framework (HUD Widgets) ===
			"UMG",
			"Slate",
			"SlateCore",

			// === Audio (432Hz Resonance & Spatial Sound) ===
			"AudioMixer",
			"AudioExtensions"
		});

		PrivateDependencyModuleNames.AddRange(new string[] { 
			"RenderCore",
			"RHI"
		});

		// Enable IWYU (Include What You Use) for faster compilation
		bEnforceIWYU = true;
	}
}
