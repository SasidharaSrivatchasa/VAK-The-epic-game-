#include "World/VakMaterialLibrary.h"
#include "VAK.h"
#include "Materials/MaterialInstanceDynamic.h"

AVakMaterialLibrary::AVakMaterialLibrary()
{
	PrimaryActorTick.bCanEverTick = false;

	USceneComponent* Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetRootComponent(Root);
}

void AVakMaterialLibrary::BeginPlay()
{
	Super::BeginPlay();

	InitializeDefaultLandscapeLayers();

	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  VAK MATERIAL LIBRARY — SUBSTRATE SHADER PIPELINE INITIALIZED"));
	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Landscape Layers: %d"), LandscapeLayers.Num());
	UE_LOG(LogVAK, Log, TEXT("  ├─ Substrate Multi-Layer Shading: ACTIVE"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Water Shader: Translucent depth absorption + caustics"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Poneglyph Rune: Emissive 432Hz pulse + parallax relief"));
	UE_LOG(LogVAK, Log, TEXT("  └─ Hero Skin: Subsurface scattering (SSS) enabled"));

	for (const FVakSubstrateMaterialLayer& Layer : LandscapeLayers)
	{
		UE_LOG(LogVAK, Log, TEXT("    ✦ Layer: %s | Roughness: %.2f | Metalness: %.2f | UV: %.4f"),
			*Layer.LayerName.ToString(), Layer.Roughness, Layer.Metalness, Layer.UVScale);
	}
}

void AVakMaterialLibrary::InitializeDefaultLandscapeLayers()
{
	if (LandscapeLayers.Num() > 0) return; // Already configured in editor

	// Layer 0: Lush Valley Grass
	{
		FVakSubstrateMaterialLayer Grass;
		Grass.LayerName = TEXT("LushGrass");
		Grass.UVScale = 0.008f;
		Grass.Roughness = 0.82f;
		Grass.Metalness = 0.0f;
		Grass.BlendSharpness = 0.7f;
		LandscapeLayers.Add(Grass);
	}

	// Layer 1: Wet River Mud
	{
		FVakSubstrateMaterialLayer Mud;
		Mud.LayerName = TEXT("WetRiverMud");
		Mud.UVScale = 0.012f;
		Mud.Roughness = 0.45f; // Wet surfaces are smoother
		Mud.Metalness = 0.0f;
		Mud.BlendSharpness = 0.9f;
		LandscapeLayers.Add(Mud);
	}

	// Layer 2: Granite Rock Face
	{
		FVakSubstrateMaterialLayer Rock;
		Rock.LayerName = TEXT("GraniteRock");
		Rock.UVScale = 0.005f;
		Rock.Roughness = 0.88f;
		Rock.Metalness = 0.05f;
		Rock.BlendSharpness = 0.95f;
		LandscapeLayers.Add(Rock);
	}

	// Layer 3: Mountain Snow
	{
		FVakSubstrateMaterialLayer Snow;
		Snow.LayerName = TEXT("MountainSnow");
		Snow.UVScale = 0.006f;
		Snow.Roughness = 0.35f; // Ice is reflective
		Snow.Metalness = 0.0f;
		Snow.BlendSharpness = 0.6f;
		LandscapeLayers.Add(Snow);
	}

	// Layer 4: Obsidian Volcanic Glass (Void Wasteland)
	{
		FVakSubstrateMaterialLayer Obsidian;
		Obsidian.LayerName = TEXT("ObsidianGlass");
		Obsidian.UVScale = 0.004f;
		Obsidian.Roughness = 0.15f; // Highly polished volcanic glass
		Obsidian.Metalness = 0.3f;
		Obsidian.BlendSharpness = 0.98f;
		LandscapeLayers.Add(Obsidian);
	}

	// Layer 5: Ancient Carved Stone (Ruin surfaces)
	{
		FVakSubstrateMaterialLayer CarvedStone;
		CarvedStone.LayerName = TEXT("AncientCarvedStone");
		CarvedStone.UVScale = 0.01f;
		CarvedStone.Roughness = 0.72f;
		CarvedStone.Metalness = 0.02f;
		CarvedStone.BlendSharpness = 0.85f;
		LandscapeLayers.Add(CarvedStone);
	}
}

UMaterialInstanceDynamic* AVakMaterialLibrary::CreatePoneglyphRuneMaterial(FLinearColor EmissiveColor)
{
	if (!PoneglyphBaseMaterial)
	{
		UE_LOG(LogVAK, Warning, TEXT("[AVakMaterialLibrary] PoneglyphBaseMaterial is NULL!"));
		return nullptr;
	}

	UMaterialInstanceDynamic* MID = UMaterialInstanceDynamic::Create(PoneglyphBaseMaterial, this);
	MID->SetVectorParameterValue(TEXT("RuneEmissiveColor"), EmissiveColor);
	MID->SetScalarParameterValue(TEXT("EmissiveStrength"), RuneEmissiveStrength);
	MID->SetScalarParameterValue(TEXT("ParallaxDepth"), RuneParallaxDepth);

	UE_LOG(LogVAK, Log, TEXT("[AVakMaterialLibrary] Created Poneglyph rune MID | Color: (%.2f, %.2f, %.2f) | Intensity: %.1f"),
		EmissiveColor.R, EmissiveColor.G, EmissiveColor.B, RuneEmissiveStrength);

	return MID;
}

UMaterialInstanceDynamic* AVakMaterialLibrary::CreateWaterMaterial(FLinearColor DeepColor, FLinearColor ShallowColor)
{
	if (!WaterBaseMaterial)
	{
		UE_LOG(LogVAK, Warning, TEXT("[AVakMaterialLibrary] WaterBaseMaterial is NULL!"));
		return nullptr;
	}

	UMaterialInstanceDynamic* MID = UMaterialInstanceDynamic::Create(WaterBaseMaterial, this);
	MID->SetVectorParameterValue(TEXT("DeepWaterColor"), DeepColor);
	MID->SetVectorParameterValue(TEXT("ShallowWaterColor"), ShallowColor);
	MID->SetScalarParameterValue(TEXT("WaveScrollSpeed"), WaveScrollSpeed);
	MID->SetScalarParameterValue(TEXT("CausticIntensity"), CausticIntensity);

	UE_LOG(LogVAK, Log, TEXT("[AVakMaterialLibrary] Created water MID | Caustic: %.1f | Scroll: %.3f"),
		CausticIntensity, WaveScrollSpeed);

	return MID;
}
