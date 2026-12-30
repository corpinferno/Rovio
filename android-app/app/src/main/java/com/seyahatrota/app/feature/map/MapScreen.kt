package com.seyahatrota.app.feature.map

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Map
import androidx.compose.runtime.Composable
import com.seyahatrota.app.core.ui.StagePlaceholderScreen

@Composable
fun MapScreen() {
    StagePlaceholderScreen(
        title = "Harita",
        stageLabel = "Aşama 2 — MapLibre & Stilize Dünya Haritası",
        description = "Çevrimdışı vektör dünya haritası, durak işaretleme, şehir arama ve koordinat seçimi bu aşamada eklenecektir.",
        icon = Icons.Outlined.Map
    )
}
