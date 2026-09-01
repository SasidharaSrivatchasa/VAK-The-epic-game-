#include "World/VakPoneglyphActor.h"
#include "VAK.h"
#include "Characters/VakHeroCharacter.h"
#include "Core/VakGameModeBase.h"
#include "Components/StaticMeshComponent.h"
#include "Components/BoxComponent.h"
#include "Components/PointLightComponent.h"
#include "NiagaraComponent.h"
#include "NiagaraFunctionLibrary.h"
#include "Kismet/GameplayStatics.h"
#include "Engine/StaticMesh.h"
#include "Materials/MaterialInstanceDynamic.h"

AVakPoneglyphActor::AVakPoneglyphActor()
{
	PrimaryActorTick.bCanEverTick = true;

	// Root scene component
	USceneComponent* Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetRootComponent(Root);

	// Monolith mesh — a tall obsidian slab (will be replaced with sculpted asset in production)
	MonolithMesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("MonolithMesh"));
	MonolithMesh->SetupAttachment(Root);
	MonolithMesh->SetRelativeScale3D(FVector(1.5f, 0.4f, 4.0f));
	MonolithMesh->SetRelativeLocation(FVector(0.0f, 0.0f, 200.0f));
	MonolithMesh->CastShadow = true;
	MonolithMesh->bCastDynamicShadow = true;

	// Interaction trigger volume
	InteractionVolume = CreateDefaultSubobject<UBoxComponent>(TEXT("InteractionVolume"));
	InteractionVolume->SetupAttachment(Root);
	InteractionVolume->SetBoxExtent(FVector(500.0f, 500.0f, 300.0f));
	InteractionVolume->SetCollisionProfileName(TEXT("Trigger"));
	InteractionVolume->SetGenerateOverlapEvents(true);
	InteractionVolume->OnComponentBeginOverlap.AddDynamic(this, &AVakPoneglyphActor::OnInteractionOverlapBegin);
	InteractionVolume->OnComponentEndOverlap.AddDynamic(this, &AVakPoneglyphActor::OnInteractionOverlapEnd);

	// Vertical sky-beam Niagara VFX
	SkyBeamVFX = CreateDefaultSubobject<UNiagaraComponent>(TEXT("SkyBeamVFX"));
	SkyBeamVFX->SetupAttachment(Root);
	SkyBeamVFX->SetRelativeLocation(FVector(0.0f, 0.0f, 400.0f));
	SkyBeamVFX->bAutoActivate = true;

	// Bioluminescent ambient spores around the base
	AmbientSporesVFX = CreateDefaultSubobject<UNiagaraComponent>(TEXT("AmbientSporesVFX"));
	AmbientSporesVFX->SetupAttachment(Root);
	AmbientSporesVFX->SetRelativeLocation(FVector(0.0f, 0.0f, 50.0f));
	AmbientSporesVFX->bAutoActivate = true;

	// Rune glow point light
	RuneGlowLight = CreateDefaultSubobject<UPointLightComponent>(TEXT("RuneGlowLight"));
	RuneGlowLight->SetupAttachment(Root);
	RuneGlowLight->SetRelativeLocation(FVector(0.0f, 0.0f, 250.0f));
	RuneGlowLight->SetIntensity(8000.0f);
	RuneGlowLight->SetAttenuationRadius(800.0f);
	RuneGlowLight->SetLightColor(FLinearColor(0.2f, 0.7f, 1.0f));
	RuneGlowLight->bUseInverseSquaredFalloff = true;
	RuneGlowLight->CastShadows = true;

	// Cosmic ring pivots for rotating halos
	OuterRingPivot = CreateDefaultSubobject<USceneComponent>(TEXT("OuterRingPivot"));
	OuterRingPivot->SetupAttachment(Root);
	OuterRingPivot->SetRelativeLocation(FVector(0.0f, 0.0f, 350.0f));

	MiddleRingPivot = CreateDefaultSubobject<USceneComponent>(TEXT("MiddleRingPivot"));
	MiddleRingPivot->SetupAttachment(Root);
	MiddleRingPivot->SetRelativeLocation(FVector(0.0f, 0.0f, 300.0f));

	InnerRingPivot = CreateDefaultSubobject<USceneComponent>(TEXT("InnerRingPivot"));
	InnerRingPivot->SetupAttachment(Root);
	InnerRingPivot->SetRelativeLocation(FVector(0.0f, 0.0f, 250.0f));
}

void AVakPoneglyphActor::BeginPlay()
{
	Super::BeginPlay();

	// Set colors based on Poneglyph type
	if (PoneglyphID == TEXT("DAWN"))
	{
		RuneEmissiveColor = FLinearColor(1.0f, 0.75f, 0.2f);     // Amber gold
		SkyBeamColor = FLinearColor(1.0f, 0.85f, 0.3f);
		EmissiveIntensity = 15.0f;
	}
	else if (PoneglyphID == TEXT("TEMPEST"))
	{
		RuneEmissiveColor = FLinearColor(0.1f, 0.9f, 1.0f);      // Electric cyan
		SkyBeamColor = FLinearColor(0.0f, 0.95f, 1.0f);
		EmissiveIntensity = 20.0f;
	}
	else if (PoneglyphID == TEXT("VOID"))
	{
		RuneEmissiveColor = FLinearColor(0.6f, 0.15f, 1.0f);     // Deep violet
		SkyBeamColor = FLinearColor(0.55f, 0.1f, 0.95f);
		EmissiveIntensity = 25.0f;
	}

	// Apply emissive color to rune glow light
	RuneGlowLight->SetLightColor(RuneEmissiveColor);

	UE_LOG(LogVAK, Log, TEXT("[AVakPoneglyphActor] %s Poneglyph manifested at %s. Awaiting decryption."),
		*PoneglyphID.ToString(), *GetActorLocation().ToString());
}

void AVakPoneglyphActor::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	PulseTimer += DeltaTime;

	// ═══════════════════════════════════════════════
	// 432Hz Heartbeat Emissive Pulse
	// ═══════════════════════════════════════════════
	float Pulse = (FMath::Sin(PulseTimer * 2.0f * PI * 0.432f) + 1.0f) * 0.5f; // 0-1 range at ~432Hz visual
	float CurrentIntensity = EmissiveIntensity * (0.6f + Pulse * 0.4f);

	RuneGlowLight->SetIntensity(CurrentIntensity * 500.0f);

	// ═══════════════════════════════════════════════
	// Cosmic Ring Rotation Animation
	// ═══════════════════════════════════════════════
	if (OuterRingPivot)
	{
		FRotator OuterRot = OuterRingPivot->GetRelativeRotation();
		OuterRot.Yaw += OuterRingRotationSpeed * DeltaTime;
		OuterRingPivot->SetRelativeRotation(OuterRot);
	}
	if (MiddleRingPivot)
	{
		FRotator MidRot = MiddleRingPivot->GetRelativeRotation();
		MidRot.Pitch += (OuterRingRotationSpeed + InnerRingRotationSpeed) * 0.5f * DeltaTime;
		MiddleRingPivot->SetRelativeRotation(MidRot);
	}
	if (InnerRingPivot)
	{
		FRotator InnerRot = InnerRingPivot->GetRelativeRotation();
		InnerRot.Yaw += InnerRingRotationSpeed * DeltaTime;
		InnerRot.Roll += InnerRingRotationSpeed * 0.3f * DeltaTime;
		InnerRingPivot->SetRelativeRotation(InnerRot);
	}

	// ═══════════════════════════════════════════════
	// Decryption Ritual Progress
	// ═══════════════════════════════════════════════
	if (bDecryptionActive && !bIsUnsealed)
	{
		DecryptionProgress += DeltaTime / 8.0f; // 8-second ritual

		// Escalating visual intensity during ritual
		float RitualIntensity = FMath::Lerp(1.0f, 5.0f, DecryptionProgress);
		RuneGlowLight->SetIntensity(CurrentIntensity * 500.0f * RitualIntensity);

		// Screen shake escalation
		if (APlayerController* PC = UGameplayStatics::GetPlayerController(GetWorld(), 0))
		{
			float ShakeStrength = FMath::Lerp(0.1f, 2.0f, DecryptionProgress);
			// Camera shake would be applied via CameraShakeBase blueprint
		}

		if (DecryptionProgress >= 1.0f)
		{
			CompleteUnsealing();
		}
	}
}

void AVakPoneglyphActor::BeginDecryptionRitual()
{
	if (bIsUnsealed || bDecryptionActive) return;
	if (!bPlayerInRange) return;

	bDecryptionActive = true;
	DecryptionProgress = 0.0f;

	UE_LOG(LogVAK, Warning, TEXT("═══════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Warning, TEXT("  ★ DECRYPTION RITUAL BEGUN: %s Poneglyph"), *PoneglyphID.ToString());
	UE_LOG(LogVAK, Warning, TEXT("  The ancient runes are resonating with 432Hz frequency..."));
	UE_LOG(LogVAK, Warning, TEXT("═══════════════════════════════════════════════════════════"));
}

void AVakPoneglyphActor::CompleteUnsealing()
{
	bIsUnsealed = true;
	bDecryptionActive = false;
	DecryptionProgress = 1.0f;

	UE_LOG(LogVAK, Warning, TEXT("★★★ PONEGLYPH UNSEALED: %s ★★★"), *PoneglyphID.ToString());
	UE_LOG(LogVAK, Warning, TEXT("  Japanese Inscription: %s"), *JapaneseInscription.ToString());
	UE_LOG(LogVAK, Warning, TEXT("  Telugu Translation:   %s"), *TeluguTranslation.ToString());

	// Spawn decryption burst VFX
	if (DecryptionBurstVFXAsset)
	{
		UNiagaraFunctionLibrary::SpawnSystemAtLocation(
			GetWorld(),
			DecryptionBurstVFXAsset,
			GetActorLocation() + FVector(0.0f, 0.0f, 200.0f),
			FRotator::ZeroRotator,
			FVector(3.0f),
			true,
			true
		);
	}

	// Permanently boost rune glow
	EmissiveIntensity = 50.0f;
	RuneGlowLight->SetIntensity(25000.0f);
	RuneGlowLight->SetAttenuationRadius(1500.0f);

	// Notify game mode to shift world atmosphere
	if (AVakGameModeBase* GM = Cast<AVakGameModeBase>(UGameplayStatics::GetGameMode(GetWorld())))
	{
		GM->OnPoneglyphUnsealed(PoneglyphID, ThemeOnUnseal);
	}

	// Broadcast delegate for Blueprint listeners
	OnPoneglyphUnsealedDelegate.Broadcast(PoneglyphID, ThemeOnUnseal);
}

void AVakPoneglyphActor::OnInteractionOverlapBegin(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
	UPrimitiveComponent* OtherComp, int32 OtherBodyIndex, bool bFromSweep, const FHitResult& SweepResult)
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(OtherActor))
	{
		bPlayerInRange = true;
		UE_LOG(LogVAK, Log, TEXT("[AVakPoneglyphActor] Hero entered %s Poneglyph interaction zone. Press [E] to decrypt."),
			*PoneglyphID.ToString());
	}
}

void AVakPoneglyphActor::OnInteractionOverlapEnd(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
	UPrimitiveComponent* OtherComp, int32 OtherBodyIndex)
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(OtherActor))
	{
		bPlayerInRange = false;

		if (bDecryptionActive)
		{
			bDecryptionActive = false;
			DecryptionProgress = 0.0f;
			UE_LOG(LogVAK, Warning, TEXT("[AVakPoneglyphActor] Decryption INTERRUPTED — player left range."));
		}
	}
}
