#include "Subsystems/VakVoicecastSubsystem.h"
#include "VAK.h"
#include "WebSocketsModule.h"
#include "Json.h"
#include "JsonObjectConverter.h"

void UVakVoicecastSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	UE_LOG(LogVAK, Log, TEXT("[VakVoicecastSubsystem] Initialized. Ready for AI Voicecasting."));
}

void UVakVoicecastSubsystem::Deinitialize()
{
	Disconnect();
	Super::Deinitialize();
}

void UVakVoicecastSubsystem::ConnectToAIBackend(const FString& ServerURL)
{
	if (IsConnected()) return;

	if (!FModuleManager::Get().IsModuleLoaded("WebSockets"))
	{
		FModuleManager::Get().LoadModule("WebSockets");
	}

	WebSocket = FWebSocketsModule::Get().CreateWebSocket(ServerURL);

	WebSocket->OnConnected().AddUObject(this, &UVakVoicecastSubsystem::OnConnected);
	WebSocket->OnConnectionError().AddUObject(this, &UVakVoicecastSubsystem::OnConnectionError);
	WebSocket->OnClosed().AddUObject(this, &UVakVoicecastSubsystem::OnClosed);
	WebSocket->OnMessage().AddUObject(this, &UVakVoicecastSubsystem::OnMessage);

	WebSocket->Connect();
	UE_LOG(LogVAK, Log, TEXT("[VakVoicecastSubsystem] Connecting to: %s"), *ServerURL);
}

void UVakVoicecastSubsystem::Disconnect()
{
	if (WebSocket.IsValid() && WebSocket->IsConnected())
	{
		WebSocket->Close();
	}
}

bool UVakVoicecastSubsystem::IsConnected() const
{
	return WebSocket.IsValid() && WebSocket->IsConnected();
}

void UVakVoicecastSubsystem::SendSpeechIncantation(const FString& TranscriptJa, const FString& TargetRune)
{
	if (!IsConnected())
	{
		UE_LOG(LogVAK, Warning, TEXT("[VakVoicecastSubsystem] Cannot send voicecast; WebSocket disconnected."));
		return;
	}

	TSharedPtr<FJsonObject> JsonPayload = MakeShared<FJsonObject>();
	JsonPayload->SetStringField(TEXT("event_type"), TEXT("speech_input"));
	JsonPayload->SetStringField(TEXT("transcript_ja"), TranscriptJa);
	JsonPayload->SetStringField(TEXT("target_phrase"), TargetRune);

	FString OutputString;
	TSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&OutputString);
	FJsonSerializer::Serialize(JsonPayload.ToSharedRef(), Writer);

	WebSocket->Send(OutputString);
	UE_LOG(LogVAK, Log, TEXT("[VakVoicecastSubsystem] Sent Kotodama Incantation: %s"), *TranscriptJa);
}

void UVakVoicecastSubsystem::OnConnected()
{
	UE_LOG(LogVAK, Log, TEXT("[VakVoicecastSubsystem] Successfully connected to FastAPI AI Core!"));
}

void UVakVoicecastSubsystem::OnConnectionError(const FString& Error)
{
	UE_LOG(LogVAK, Error, TEXT("[VakVoicecastSubsystem] WebSocket Connection Error: %s"), *Error);
}

void UVakVoicecastSubsystem::OnClosed(int32 StatusCode, const FString& Reason, bool bWasClean)
{
	UE_LOG(LogVAK, Warning, TEXT("[VakVoicecastSubsystem] WebSocket Closed: %s (Code %d)"), *Reason, StatusCode);
}

void UVakVoicecastSubsystem::OnMessage(const FString& MessageString)
{
	TSharedPtr<FJsonObject> JsonObj;
	TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(MessageString);

	if (FJsonSerializer::Deserialize(Reader, JsonObj) && JsonObj.IsValid())
	{
		FString EventType = JsonObj->GetStringField(TEXT("event_type"));

		if (EventType == TEXT("npc_speech_response"))
		{
			FString NpcKey = JsonObj->GetStringField(TEXT("npc_key"));
			float Accuracy = JsonObj->GetNumberField(TEXT("pronunciation_accuracy"));

			const TSharedPtr<FJsonObject>* DialogueObj;
			FString SpeechJa = TEXT("");
			FString SpeechTe = TEXT("");

			if (JsonObj->TryGetObjectField(TEXT("dialogue"), DialogueObj))
			{
				SpeechJa = (*DialogueObj)->GetStringField(TEXT("ja"));
				SpeechTe = (*DialogueObj)->GetStringField(TEXT("te"));
			}

			OnVoiceResponseReceived.Broadcast(NpcKey, SpeechJa, SpeechTe, Accuracy);

			// VANI Guidance
			const TSharedPtr<FJsonObject>* VaniObj;
			if (JsonObj->TryGetObjectField(TEXT("vani_guidance"), VaniObj))
			{
				FString Emotion = (*VaniObj)->GetStringField(TEXT("emotion"));
				FString GuideTe = (*VaniObj)->GetStringField(TEXT("speech_te"));
				FString GuideEn = (*VaniObj)->GetStringField(TEXT("speech_en"));
				OnVaniGuidanceReceived.Broadcast(Emotion, GuideTe, GuideEn);
			}

			// Unlocked Rune
			FString UnlockedRune = JsonObj->GetStringField(TEXT("unlocked_rune"));
			if (!UnlockedRune.IsEmpty())
			{
				OnRuneUnlocked.Broadcast(UnlockedRune);
			}
		}
	}
}
