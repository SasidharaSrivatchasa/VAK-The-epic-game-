#include "Characters/VakHeroCharacter.h"
#include "VAK.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "NiagaraComponent.h"
#include "NiagaraFunctionLibrary.h"
#include "Subsystems/VakWantedHeatSubsystem.h"
#include "Subsystems/VakVoicecastSubsystem.h"

AVakHeroCharacter::AVakHeroCharacter()
{
	PrimaryActorTick.bCanEverTick = true;

	// GTA-Style Camera Boom setup
	CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
	CameraBoom->SetupAttachment(RootComponent);
	CameraBoom->TargetArmLength = 450.0f;
	CameraBoom->bUsePawnControlRotation = true;
	CameraBoom->SocketOffset = FVector(0.0f, 60.0f, 75.0f); // Over-the-shoulder

	FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
	FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
	FollowCamera->bUsePawnControlRotation = false;

	// Movement Settings
	bUseControllerRotationPitch = false;
	bUseControllerRotationYaw = false;
	bUseControllerRotationRoll = false;

	GetCharacterMovement()->bOrientRotationToMovement = true;
	GetCharacterMovement()->RotationRate = FRotator(0.0f, 640.0f, 0.0f);
	GetCharacterMovement()->MaxWalkSpeed = 500.0f;
	GetCharacterMovement()->JumpZVelocity = 700.0f;
	GetCharacterMovement()->AirControl = 0.35f;

	// Solo Leveling Shadow Mist Component
	ShadowMistComp = CreateDefaultSubobject<UNiagaraComponent>(TEXT("ShadowMistComp"));
	ShadowMistComp->SetupAttachment(RootComponent);
	ShadowMistComp->bAutoActivate = true;
}

void AVakHeroCharacter::BeginPlay()
{
	Super::BeginPlay();
	UE_LOG(LogVAK, Log, TEXT("[AVakHeroCharacter] Awakened at the Dimensional Boundary."));

	// Auto-connect to FastAPI Voice Engine
	if (UGameInstance* GI = GetGameInstance())
	{
		if (UVakVoicecastSubsystem* VoiceSubsystem = GI->GetSubsystem<UVakVoicecastSubsystem>())
		{
			VoiceSubsystem->ConnectToAIBackend();
		}
	}
}

void AVakHeroCharacter::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
}

void AVakHeroCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	Super::SetupPlayerInputComponent(PlayerInputComponent);
}

void AVakHeroCharacter::Move(const FInputActionValue& Value)
{
	FVector2D MovementVector = Value.Get<FVector2D>();

	if (Controller != nullptr)
	{
		const FRotator Rotation = Controller->GetControlRotation();
		const FRotator YawRotation(0, Rotation.Yaw, 0);

		const FVector ForwardDirection = FRotationMatrix(YawRotation).GetUnitAxis(EAxis::X);
		const FVector RightDirection = FRotationMatrix(YawRotation).GetUnitAxis(EAxis::Y);

		AddMovementInput(ForwardDirection, MovementVector.Y);
		AddMovementInput(RightDirection, MovementVector.X);
	}
}

void AVakHeroCharacter::Look(const FInputActionValue& Value)
{
	FVector2D LookAxisVector = Value.Get<FVector2D>();

	if (Controller != nullptr)
	{
		AddControllerYawInput(LookAxisVector.X);
		AddControllerPitchInput(LookAxisVector.Y);
	}
}

void AVakHeroCharacter::StartSprint()
{
	bIsSprinting = true;
	GetCharacterMovement()->MaxWalkSpeed = 950.0f;
}

void AVakHeroCharacter::StopSprint()
{
	bIsSprinting = false;
	GetCharacterMovement()->MaxWalkSpeed = 500.0f;
}

void AVakHeroCharacter::ExecuteLightAttack()
{
	AttackComboIndex = (AttackComboIndex + 1) % 3;
	UE_LOG(LogVAK, Log, TEXT("[AVakHeroCharacter] Executing Demon Slayer Sun Breathing Flame Slash Combo #%d"), AttackComboIndex);

	if (FlameSlashVFX)
	{
		UNiagaraFunctionLibrary::SpawnSystemAtLocation(
			GetWorld(),
			FlameSlashVFX,
			GetActorLocation() + GetActorForwardVector() * 120.0f,
			GetActorRotation()
		);
	}

	// Add slight wanted heat
	if (UWorld* World = GetWorld())
	{
		if (UVakWantedHeatSubsystem* HeatSubsystem = World->GetSubsystem<UVakWantedHeatSubsystem>())
		{
			HeatSubsystem->AddCrimeHeat(2.0f);
		}
	}
}

void AVakHeroCharacter::ExecuteVakSoundBlast()
{
	if (Mana < 25.0f) return;

	Mana -= 25.0f;
	VakResonance = FMath::Min(100.0f, VakResonance + 10.0f);
	UE_LOG(LogVAK, Log, TEXT("[AVakHeroCharacter] Unleashed 432Hz VAK Acoustic Resonance Shockwave!"));

	if (VakSoundwaveBlastVFX)
	{
		UNiagaraFunctionLibrary::SpawnSystemAtLocation(
			GetWorld(),
			VakSoundwaveBlastVFX,
			GetActorLocation(),
			GetActorRotation()
		);
	}

	// Loud frequency alerts 5 Elders
	if (UWorld* World = GetWorld())
	{
		if (UVakWantedHeatSubsystem* HeatSubsystem = World->GetSubsystem<UVakWantedHeatSubsystem>())
		{
			HeatSubsystem->AddCrimeHeat(10.0f);
		}
	}
}

void AVakHeroCharacter::TriggerVoicecastMode()
{
	UE_LOG(LogVAK, Log, TEXT("[AVakHeroCharacter] Activating Japanese Voicecast Incantation stance..."));

	if (UGameInstance* GI = GetGameInstance())
	{
		if (UVakVoicecastSubsystem* VoiceSubsystem = GI->GetSubsystem<UVakVoicecastSubsystem>())
		{
			VoiceSubsystem->SendSpeechIncantation(TEXT("ひかりをはなた"), TEXT("ひかりをはなた"));
		}
	}
}
