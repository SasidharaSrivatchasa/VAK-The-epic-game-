#include "Subsystems/VakPoneglyphSubsystem.h"
#include "VAK.h"
#include "Subsystems/VakWantedHeatSubsystem.h"

void UVakPoneglyphSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);

	// Register the 3 Primordial Poneglyph Monoliths
	FPoneglyphData DawnPG;
	DawnPG.Id = TEXT("DAWN_PONEGLYPH");
	DawnPG.Name = TEXT("Poneglyph of the Dawn (ఉషోదయ శిలాశాసనం)");
	DawnPG.Zone = TEXT("Solaria Highlands");
	DawnPG.WorldLocation = FVector(0.0f, 0.0f, 0.0f);
	DawnPG.RuneTextJa = TEXT("光を放て (Hikari o Hanate)");
	DawnPG.RuneTextTe = TEXT("వెలుగును విరజిమ్ము (Shine the Divine Light)");
	DawnPG.bIsDeciphered = false;
	RegisteredPoneglyphs.Add(DawnPG);

	FPoneglyphData TempestPG;
	TempestPG.Id = TEXT("TEMPEST_PONEGLYPH");
	TempestPG.Name = TEXT("Poneglyph of the Tempest (తుఫాను శిలాశాసనం)");
	TempestPG.Zone = TEXT("Tempest Abyss");
	TempestPG.WorldLocation = FVector(-3500.0f, 1800.0f, 0.0f);
	TempestPG.RuneTextJa = TEXT("嵐を呼べ (Arashi o Yobe)");
	TempestPG.RuneTextTe = TEXT("తుఫానును పిలువు (Summon the Storm)");
	TempestPG.bIsDeciphered = false;
	RegisteredPoneglyphs.Add(TempestPG);

	FPoneglyphData VoidPG;
	VoidPG.Id = TEXT("VOID_PONEGLYPH");
	VoidPG.Name = TEXT("Poneglyph of the Shadow Void (శూన్య శిలాశాసనం)");
	VoidPG.Zone = TEXT("Cursed Obsidian Island");
	VoidPG.WorldLocation = FVector(3200.0f, 2200.0f, 0.0f);
	VoidPG.RuneTextJa = TEXT("闇を切り裂け (Yami o Kirisake)");
	VoidPG.RuneTextTe = TEXT("చీకటిని చీల్చివేయి (Tear the Darkness)");
	VoidPG.bIsDeciphered = false;
	RegisteredPoneglyphs.Add(VoidPG);

	UE_LOG(LogVAK, Log, TEXT("[VakPoneglyphSubsystem] Initialized with 3 Ancient Cosmic Poneglyphs."));
}

bool UVakPoneglyphSubsystem::DecipherPoneglyph(const FString& PoneglyphId)
{
	for (FPoneglyphData& PG : RegisteredPoneglyphs)
	{
		if (PG.Id == PoneglyphId && !PG.bIsDeciphered)
		{
			PG.bIsDeciphered = true;

			if (PoneglyphId == TEXT("DAWN_PONEGLYPH")) CurrentTheme = EVakWorldTheme::SOLAR_DAWN;
			else if (PoneglyphId == TEXT("TEMPEST_PONEGLYPH")) CurrentTheme = EVakWorldTheme::TEMPEST_CYAN;
			else if (PoneglyphId == TEXT("VOID_PONEGLYPH")) CurrentTheme = EVakWorldTheme::SHADOW_VOID;

			UE_LOG(LogVAK, Log, TEXT("[VakPoneglyphSubsystem] Successfully deciphered: %s. Shifting world atmosphere!"), *PG.Name);

			// Clear wanted crime heat
			if (UWorld* World = GetWorld())
			{
				if (UVakWantedHeatSubsystem* HeatSubsystem = World->GetSubsystem<UVakWantedHeatSubsystem>())
				{
					HeatSubsystem->ClearCrimeHeat();
				}
			}

			OnPoneglyphDeciphered.Broadcast(PoneglyphId, CurrentTheme);
			return true;
		}
	}
	return false;
}
