module vietqr_mod
  implicit none
  private
  public :: crc16

contains

  function crc16(str) result(crc)
    character(len=*), intent(in) :: str
    integer(kind=4) :: crc
    integer :: i, j, b

    crc = 65535 ! 0xFFFF
    do i = 1, len_trim(str)
      b = iachar(str(i:i))
      crc = ieor(crc, ishft(b, 8))
      do j = 1, 8
        if (btest(crc, 15)) then
          crc = iand(ieor(ishft(crc, 1), 4129), 65535) ! 0x1021
        else
          crc = iand(ishft(crc, 1), 65535)
        end if
      end do
    end do
  end function crc16

end module vietqr_mod
