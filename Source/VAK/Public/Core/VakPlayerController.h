#pragma once

#include "CoreMinimal.h"
#include "GameFramework/PlayerController.h"
#include "InputActionValue.h"
#include "VakPlayerController.generated.h"

class UInputMappingContext;
class UInputAction;

/**
 * AVakPlayerController
 * 
 * Custom player controller handling Enhanced Input binding,
 * mouse look sensitivity, HUD widget management, and
 * voicecast microphone UI toggle.
 */
UCLASS()
class VAK_API AVakPlayerController : public APlayerController
{
	GENERATED_BODY()

public:
	AVakPlayerController();

protected:
	virtual void BeginPlay() override;
	virtual void SetupInputComponent() override;
	virtual void OnPossess(APawn* InPawn) override;

public:
	// ────────────────────────────────────────────────────
	// Enhanced Input Context & Actions
	// ────────────────────────────────────────────────────

	/** Primary gameplay input mapping context */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputMappingContext> VakMappingContext;

	/** Move (WASD / Left Stick) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> MoveAction;

	/** Look (Mouse / Right Stick) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> LookAction;

	/** Jump (Space / South Face Button) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> JumpAction;

	/** Sprint (Left Shift / Left Stick Click) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> SprintAction;

	/** Light Attack — Demon Slayer Flame Slash (Left Click / J) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> LightAttackAction;

	/** VAK Sound Blast — 432Hz Resonance Shockwave (K) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> VakBlastAction;

	/** Commandeer Cyber-Vimana Vehicle (F) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> CommandeerAction;

	/** Voicecast — Live Microphone Incantation Mode (V) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> VoicecastAction;

	/** Interact — Poneglyph Decryption / NPC Dialogue (E) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Input")
	TObjectPtr<UInputAction> InteractAction;

	// ────────────────────────────────────────────────────
	// HUD & UI
	// ────────────────────────────────────────────────────

	/** Whether the voicecast microphone overlay is visible */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|UI")
	bool bVoicecastOverlayActive = false;

	/** Mouse sensitivity multiplier */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Input")
	float MouseSensitivity = 1.0f;

private:
	// Input handler delegates bound to hero character
	void HandleMove(const FInputActionValue& Value);
	void HandleLook(const FInputActionValue& Value);
	void HandleJump();
	void HandleSprintStart();
	void HandleSprintStop();
	void HandleLightAttack();
	void HandleVakBlast();
	void HandleCommandeer();
	void HandleVoicecast();
	void HandleInteract();
};
