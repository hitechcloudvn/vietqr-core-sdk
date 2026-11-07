Object subclass: #VietQR
	instanceVariableNames: ''
	classVariableNames: ''
	poolDictionaries: ''
	category: 'VietQR-Core'!

!VietQR class methodsFor: 'generating'!
quicklink: bankBin account: account template: template format: format
	| ext |
	ext := (format asLowercase = 'svg') ifTrue: [ '.svg' ] ifFalse: [ '.png' ].
	^ '/image/', bankBin, '-', account, '-', template, ext! !
