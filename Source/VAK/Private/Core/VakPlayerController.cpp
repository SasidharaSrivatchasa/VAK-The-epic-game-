#include "Core/VakPlayerController.h"
#include "VAK.h"
#include "Characters/VakHeroCharacter.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "InputMappingContext.h"

AVakPlayerController::AVakPlayerController()
{
	UE_LOG(LogVAK, Log, TEXT("[AVakPlayerController] Controller constructed."));
}

void AVakPlayerController::BeginPlay()
{
	Super::BeginPlay();

	// Add Enhanced Input Mapping Context
	if (UEnhancedInputLocalPlayerSubsystem* Subsystem = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(GetLocalPlayer()))
	{
		if (VakMappingContext)
		{
			Subsystem->AddMappingContext(VakMappingContext, 0);
			UE_LOG(LogVAK, Log, TEXT("[AVakPlayerController] Enhanced Input Mapping Context bound."));
		}
		else
		{
			UE_LOG(LogVAK, Warning, TEXT("[AVakPlayerController] VakMappingContext is NULL — assign in Blueprint!"));
		}
	}

	// Show mouse cursor initially hidden for gameplay
	bShowMouseCursor = false;
	SetInputMode(FInputModeGameOnly());
}

void AVakPlayerController::OnPossess(APawn* InPawn)
{
	Super::OnPossess(InPawn);

	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(InPawn))
	{
		UE_LOG(LogVAK, Log, TEXT("[AVakPlayerController] Possessed AVakHeroCharacter at location: %s"),
			*Hero->GetActorLocation().ToString());
	}
}

void AVakPlayerController::SetupInputComponent()
{
	Super::SetupInputComponent();

	if (UEnhancedInputComponent* EnhancedInput = Cast<UEnhancedInputComponent>(InputComponent))
	{
		// Movement
		if (MoveAction)
		{
			EnhancedInput->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleMove);
		}
		// Camera Look
		if (LookAction)
		{
			EnhancedInput->BindAction(LookAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleLook);
		}
		// Jump
		if (JumpAction)
		{
			EnhancedInput->BindAction(JumpAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleJump);
		}
		// Sprint
		if (SprintAction)
		{
			EnhancedInput->BindAction(SprintAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleSprintStart);
			EnhancedInput->BindAction(SprintAction, ETriggerEvent::Completed, this, &AVakPlayerController::HandleSprintStop);
		}
		// Light Attack
		if (LightAttackAction)
		{
			EnhancedInput->BindAction(LightAttackAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleLightAttack);
		}
		// VAK Sound Blast
		if (VakBlastAction)
		{
			EnhancedInput->BindAction(VakBlastAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleVakBlast);
		}
		// Commandeer Vehicle
		if (CommandeerAction)
		{
			EnhancedInput->BindAction(CommandeerAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleCommandeer);
		}
		// Voicecast
		if (VoicecastAction)
		{
			EnhancedInput->BindAction(VoicecastAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleVoicecast);
		}
		// Interact
		if (InteractAction)
		{
			EnhancedInput->BindAction(InteractAction, ETriggerEvent::Triggered, this, &AVakPlayerController::HandleInteract);
		}

		UE_LOG(LogVAK, Log, TEXT("[AVakPlayerController] All Enhanced Input actions bound successfully."));
	}
}

// ─────────────────────────────────────────────────────────────
// Input Handlers — Delegate to Hero Character
// ─────────────────────────────────────────────────────────────

void AVakPlayerController::HandleMove(const FInputActionValue& Value)
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(GetPawn()))
	{
		Hero->Move(Value);
	}
}

void AVakPlayerController::HandleLook(const FInputActionValue& Value)
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(GetPawn()))
	{
		Hero->Look(Value);
	}
}

void AVakPlayerController::HandleJump()
{
	if (ACharacter* Char = GetCharacter())
	{
		Char->Jump();
	}
}

void AVakPlayerController::HandleSprintStart()
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(GetPawn()))
	{
		Hero->StartSprint();
	}
}

void AVakPlayerController::HandleSprintStop()
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(GetPawn()))
	{
		Hero->StopSprint();
	}
}

void AVakPlayerController::HandleLightAttack()
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(GetPawn()))
	{
		Hero->ExecuteLightAttack();
	}
}

void AVakPlayerController::HandleVakBlast()
{
	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(GetPawn()))
	{
		Hero->ExecuteVakSoundBlast();
	}
}

void AVakPlayerController::HandleCommandeer()
{
	UE_LOG(LogVAK, Log, TEXT("[AVakPlayerController] Commandeer Cyber-Vimana triggered."));
	// Vehicle commandeering handled by overlap detection in AVakCyberVimana
}

void AVakPlayerController::HandleVoicecast()
{
	bVoicecastOverlayActive = !bVoicecastOverlayActive;

	if (AVakHeroCharacter* Hero = Cast<AVakHeroCharacter>(GetPawn()))
	{
		Hero->TriggerVoicecastMode();
	}

	UE_LOG(LogVAK, Log, TEXT("[AVakPlayerController] Voicecast Overlay: %s"),
		bVoicecastOverlayActive ? TEXT("ACTIVE") : TEXT("HIDDEN"));
}

void AVakPlayerController::HandleInteract()
{
	UE_LOG(LogVAK, Log, TEXT("[AVakPlayerController] Interact triggered — checking for Poneglyphs & NPCs in range."));
	// Interaction handled by collision overlap traces on Poneglyph actors
}
