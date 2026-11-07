Imports System
Imports System.Text
Imports System.Collections.Generic

Public Class VietQRModule
    Public Shared Function CalculateCrc16(data As String) As UShort
        Dim bytes As Byte() = Encoding.UTF8.GetBytes(data)
        Dim crc As UShort = &HFFFFUS
        For Each b As Byte In bytes
            crc = crc Xor (CUShort(b) << 8)
            For i As Integer = 0 To 7
                If (crc And &H8000US) <> 0 Then
                    crc = ((crc << 1) Xor &H1021US) And &HFFFFUS
                Else
                    crc = (crc << 1) And &HFFFFUS
                End If
            Next
        Next
        Return crc
    End Function

    Public Shared Function QuickLink(bankBin As String, account As String, Optional template As String = "compact2", Optional amount As Long = 0, Optional memo As String = "", Optional baseUrl As String = "/image", Optional format As String = "png") As String
        Dim ext As String = If(format.ToLower() = "svg", ".svg", ".png")
        Dim base As String = baseUrl.TrimEnd("/"c)
        Dim slug As String = $"{bankBin}-{account}-{template}{ext}"
        Dim queryParams As New List(Of String)()
        If amount > 0 Then queryParams.Add($"amount={amount}")
        If Not String.IsNullOrEmpty(memo) Then queryParams.Add($"addInfo={Uri.EscapeDataString(memo)}")
        Dim query As String = If(queryParams.Count > 0, "?" & String.Join("&", queryParams), "")
        Return $"{base}/{slug}{query}"
    End Function
End Class
