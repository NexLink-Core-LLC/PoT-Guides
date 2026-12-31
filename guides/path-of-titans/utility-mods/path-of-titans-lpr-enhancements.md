# Path of Titans LPR Enhancements

## LPR Enhancements Documentation

> [!NOTE]
> This mod is in active development meaning there may be several bugs. Our testing team is small and often misses uncommon bugs. If any bugs or issues are found, please report them directly to Lazarus Point Realism Discord Server and open a Clarification Ticket. If there is anything this guide does not cover effectively, feel free to reach out to us via our Discord Server over a Clarification Ticket. You may suggest ideas and feedback for our guide and mod here as well. You do **not** need to be registered in order to open a Clarification Ticket.

This mod requires the “LPR Manager” Creator Mode Object to be placed. Only place ONE per server, more than one can cause console spam and lag. It's recommended to save this to your default creator mode save so it persists past restarts.  

Unless there is a setting to disable something, it is always enabled. Enabling and disabling features, alongside adjusting perfect diet lists goes under a custom `[LPRSettings]` header in your `Game.ini`.  

Only __Exhaustion__, __Intense Fracture__, and __Wounded__ can currently be disabled via configs.  
Other status effects aspects of the mod can be rendered disabled via configuring their stats. (such as setting the values of Man Down to 1, rather than 1.05). Perfect Diet can be rendered as disabled via not setting any specific diets or just not typing anything for diets.

Example `Game.ini` file:
```ini
[LPRSettings] 
ExhaustionEnabled=true
IntenseFractureEnabled=true
WoundedEnabled=true
Diet=PlayableName|PreferredFoodName,PreferredFoodName2,etc
Diet=Tyrannosaurus|Ceratosaurus
Diet=Ceratosaurus|Ceratosaurus,Tyrannosaurus
Diet=Albertaceratops|Berries,Fruit
```

When configuring the Diets, ensure that there are NO spaces and that players use the default config name that you would use to disable/enable creatures (such as, Tyrannosaurus is valid, TRex or Rex is not).  

General foods list:
```
Berries
Bones
Carrion
Fish
Flowers
Fruit
Insects
Meat
Minerals
Mushrooms
NoxiousMeat
Nuts
Roots
Shellfish
WaterPlants 
```

The following configs go under the `[/Script/PathOfTitans.IGameSession]` header in your `Game.ini` or `CurveOverrides.ini`.

These are adjusted as other configs are, in this standard formatting. Adjust the number in “ ( ) “ to adjust the stats.
`CurveOverrides=(CurveName="LPREnhancements.Exhaustion.Duration",Values=(30))` 

### Exhaustion
By default, this status occurs upon hitting 0 stamina and prevents stamina regeneration for 10 seconds.
```
CurveOverrides=(CurveName="LPREnhancements.Exhaustion.Duration",Values=(10))

CurveOverrides=(CurveName="LPREnhancements.Exhaustion.CooldownDurationMultiplier",Values=(1.5))

CurveOverrides=(CurveName="LPREnhancements.Exhaustion.StaminaRecoveryRate",Values=(0))
```

### Intense Fracture
By default, this status occurs upon receiving a bone break and lasts for 30 minutes. This status slows the player by 20% and decreases stamina by 50%.
```
CurveOverrides=(CurveName="LPREnhancements.IntenseFracture.Duration",Values=(1800)) 

CurveOverrides=(CurveName="LPREnhancements.IntenseFracture.MovementSpeedMultiplier",Values=(0.8)) 

CurveOverrides=(CurveName="LPREnhancements.IntenseFracture.MaxStamina",Values=(0.5)) 
```

### Man Down
By default, this status occurs when a group mate dies and gives the players a 5% stamina and speed boost for 1 minute.
```
CurveOverrides=(CurveName="LPREnhancements.ManDown.Duration",Values=(60))

CurveOverrides=(CurveName="LPREnhancements.ManDown.MovementSpeedMultiplier",Values=(1.05)) 

CurveOverrides=(CurveName="LPREnhancements.ManDown.MaxStamina",Values=(1.05)) 
```

### Perfect Diet
By default, this status occurs upon eating a configured perfect diet and lasts for 10 minutes. It grants 10% more health and stamina to the player. This status only applies upon eating a preferred diet and the timer does not restart upon eating more diet for balancing purposes.
```
CurveOverrides=(CurveName="LPREnhancements.PerfectDiet.Duration",Values=(600)) 
CurveOverrides=(CurveName="LPREnhancements.PerfectDiet.MaxStamina",Values=(1.1)) 
CurveOverrides=(CurveName="LPREnhancements.PerfectDiet.MaxHealth",Values=(1.1)) 
```

### Satiated
By default, this status only applies to carnivores and triggers at full hunger. Once applied, hunger drain is slowed by 15% until 75% hunger.  
`CurveOverrides=(CurveName="LPREnhancements.Satiated.HungerDepletionRate",Values=(0.85))`


### Severe Sickness
Use /sick to apply this status. By default, this command slows health recovery rate by 50%, increases hunger and thirst drain by 30%, and applies venom onto the player, giving them its side effects and visual aspect. This is not necessarily the final iteration of sicknesses in this mod.
```
CurveOverrides=(CurveName="LPREnhancements.SevereSickness.HealthRecoveryRate",Values=(0.5)) 
CurveOverrides=(CurveName="LPREnhancements.SevereSickness.ThirstDepletionRate",Values=(1.3)) 
CurveOverrides=(CurveName="LPREnhancements.SevereSickness.HungerDepletionRate",Values=(1.3)) 
CurveOverrides=(CurveName="LPREnhancements.SevereSickness.VenomHealRate",Values=(0)) 
CurveOverrides=(CurveName="LPREnhancements.SevereSickness.VenomRate",Values=(2)) 
```

### Wounded
This status only applies upon reaching 40% health, and only disappears upon hitting 75% health. By default, this status slows health recovery rate by 50% and decreases attack damage by 50%.
```
CurveOverrides=(CurveName="LPREnhancements.Wounded.AttackDamage",Values=(0.5)) 
CurveOverrides=(CurveName="LPREnhancements.Wounded.HealthRecoveryRate",Values=(0.5)) 
```

### Albino and Melanistic Skin Override

LPR Enhancements allows for skins labelled as Albino or Melanistic to override the baby skin, allowing for both to be recognisable.
This aspect of the mod cannot yet be disabled.

> [!NOTE]
> Due to Modding limitations and Path of Titans coding limitations, the Melanistic override looks yellow, rather than dark. On some skins, this looks very light. While we would like to look further into this in the future, we currently cannot find a better alternative that matches our standard of quality. Please be aware that logging can occasionally make the overlay disappear and is fixed by reshedding.

### In-game Clock

LPR Enhancements enables an in-game clock system to aid semi-realism and realism server players in knowing the time of day.
This aspect of the mod cannot yet be disabled.

The following in-game times are when the pop-ups appear in-game.
- Sunrise | 5:00 to 7:59  
- Day | 8:00 to 10:59 
- Noon | 11:00 to 13:59 
- Sunset | 14:00 to 16:59 
- Night | 17:00 to 4:59 
