#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "IWebSocket.h"
#include "VakVoicecastSubsystem.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_FourParams(FOnVakVoiceResponseReceived, const FString&, NpcKey, const FString&, SpeechJa, const FString&, SpeechTe, float, PronunciationAccuracy);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(FOnVaniCompanionGuidanceReceived, const FString&, Emotion, const FString&, GuidanceTe, const FString&, GuidanceEn);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnPoneglyphRuneUnlockedEvent, const FString&, RuneName);

UCLASS()
class VAK_API UVakVoicecastSubsystem : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

	UFUNCTION(BlueprintCallable, Category = "VAK|Voicecast")
	void ConnectToAIBackend(const FString& ServerURL = TEXT("ws://localhost:8000/v1/ws/speech-stream"));

	UFUNCTION(BlueprintCallable, Category = "VAK|Voicecast")
	void Disconnect();

	UFUNCTION(BlueprintCallable, Category = "VAK|Voicecast")
	void SendSpeechIncantation(const FString& TranscriptJa, const FString& TargetRune = TEXT("ひかりをはなた"));

	UFUNCTION(BlueprintPure, Category = "VAK|Voicecast")
	bool IsConnected() const;

	UPROPERTY(BlueprintAssignable, Category = "VAK|Voicecast|Events")
	FOnVakVoiceResponseReceived OnVoiceResponseReceived;

	UPROPERTY(BlueprintAssignable, Category = "VAK|Voicecast|Events")
	FOnVaniCompanionGuidanceReceived OnVaniGuidanceReceived;

	UPROPERTY(BlueprintAssignable, Category = "VAK|Voicecast|Events")
	FOnPoneglyphRuneUnlockedEvent OnRuneUnlocked;

private:
	TSharedPtr<IWebSocket> WebSocket;
	void OnConnected();
	void OnConnectionError(const FString& Error);
	void OnClosed(int32 StatusCode, const FString& Reason, bool bWasClean);
	void OnMessage(const FString& MessageString);
};
