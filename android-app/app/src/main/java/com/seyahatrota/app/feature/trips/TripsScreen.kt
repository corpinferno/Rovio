package com.seyahatrota.app.feature.trips

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Luggage
import androidx.compose.runtime.Composable
import com.seyahatrota.app.core.ui.StagePlaceholderScreen

@Composable
fun TripsScreen() {
    StagePlaceholderScreen(
        title = "Seyahatlerim",
        stageLabel = "Aşama 3 — Room Veritabanı",
        description = "Çoklu seyahat yönetimi, kapak fotoğrafı, durak sıralama ve rota bağlantıları bu ekranda kalıcı olarak saklanacaktır.",
        icon = Icons.Outlined.Luggage
    )
}
